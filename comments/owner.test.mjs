import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {getIdentity,handleOwner,isOwner} from './owner.mjs';

function fixture(t) {
  const db = new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const state = {
    now:Date.now(), id:121116758, allowed:true, starts:0, exchanges:0, reads:0,
    device:crypto.randomUUID(), access:crypto.randomUUID(), replies:[]
  };
  t.mock.method(Date,'now',()=>state.now);
  const env = {
    GITHUB_CLIENT_ID:'mock-app',
    POST_LIMIT:{async limit({key}) {
      assert.equal(key,'owner:start:192.0.2.1');
      state.starts++;
      return {success:state.allowed};
    }},
    DB:{
      prepare(sql) {
        const bind = (...args)=>({
          bind, run:()=>db.prepare(sql).run(...args), first:()=>db.prepare(sql).get(...args)
        });
        return bind();
      },
      async batch(list) {return list.map(s=>s.run());}
    }
  };
  t.mock.method(globalThis,'fetch',async (url,opts)=>{
    assert.equal(opts.redirect,'manual');
    assert.equal(opts.headers.Accept,'application/json');
    if (url === 'https://api.github.com/user') {
      state.reads++;
      assert.equal(opts.method,'GET');
      assert.equal(opts.headers.Authorization,'Bearer '+state.access);
      return state.profile || Response.json({id:state.id,login:'RongyaoLee'});
    }
    assert.equal(opts.method,'POST');
    const form = Object.fromEntries(opts.body);
    if (url === 'https://github.com/login/device/code') {
      assert.deepEqual(form,{client_id:'mock-app'});
      return Response.json({device_code:state.device,user_code:'TEST-CODE',interval:6,expires_in:900});
    }
    assert.equal(url,'https://github.com/login/oauth/access_token');
    assert.deepEqual(form,{client_id:'mock-app',device_code:state.device,
      grant_type:'urn:ietf:params:oauth:grant-type:device_code'});
    state.exchanges++;
    const reply = state.replies.shift();
    if (reply instanceof Error) throw reply;
    if (reply instanceof Response) return reply;
    return Response.json(reply || {access_token:state.access});
  });
  const request = (token,body={})=>new Request('https://example.com/api/owner',{
    method:'POST',body:JSON.stringify(body),headers:{
      'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',
      ...(token ? {Authorization:'Bearer '+token} : {})
    }
  });
  async function invoke(action,status=200,token,body,publicLogin=false) {
    const res = await handleOwner(request(token,body),env,action,publicLogin);
    assert.equal(res.status,status);
    assert.equal(res.headers.get('cache-control'),'no-store');
    const text = await res.text();
    assert.ok(!text.includes(state.device) && !text.includes(state.access));
    const data = JSON.parse(text);
    if (status!==200) assert.match(data.error,/[\u4e00-\u9fff]/);
    return data;
  }
  const github = (action,status,token,body) => invoke(action,status,token,body,true);
  async function begin(call=invoke) {
    const {userCode,challenge,interval,expiresIn} = await call('start');
    assert.equal(userCode,'TEST-CODE');
    assert.equal(interval,6);
    assert.equal(expiresIn,900);
    assert.match(challenge,/^[a-f0-9]{64}$/);
    return (status,extra={})=>call('poll',status,null,{challenge,...extra});
  }
  return {state,env,db,invoke,begin,github,owner:token=>isOwner(request(token),env),
    identity:token=>getIdentity(request(token),env),
    advance:s=>{state.now+=1000*s;}};
}

test('login, reload without GitHub, challenge replay, logout',async t=>{
  const {begin,invoke,owner,advance,state,db} = fixture(t);
  const poll = await begin();
  advance(6);
  const {token,expiresIn} = await poll();
  assert.match(token,/^[a-f0-9]{64}$/);
  assert.equal(expiresIn,604800);
  assert.equal(db.prepare('SELECT hash FROM owner_sessions').get().hash,
    createHash('sha256').update(token).digest('hex'));
  assert.equal(db.prepare('SELECT * FROM owner_devices').get(),undefined);
  await poll(410);
  assert.equal(await owner(token),true);
  assert.equal(await owner('0'.repeat(64)),false);
  advance(20);
  assert.deepEqual(await invoke('status',200,token),{owner:true,expiresIn:604780});
  assert.equal(state.reads,1);
  await invoke('logout',401);
  await invoke('logout',200,token);
  assert.equal(await owner(token),false);
  await invoke('status',401,token);
});

test('reject wrong numeric ID even when login matches',async t=>{
  const {begin,state,advance,db} = fixture(t);
  state.id++;
  const poll = await begin();
  advance(6);
  await poll(403);
  await poll(410);
  assert.equal(state.reads,1);
  assert.equal(db.prepare('SELECT * FROM owner_sessions').get(),undefined);
});

test('verified visitor identity survives reload and cannot use legacy owner APIs',async t=>{
  const {begin,state,env,advance,db,github,invoke,owner,identity} = fixture(t);
  // Even a matching login and extra profile fields cannot confer owner status.
  const guest={id:40001,login:'RongyaoLee',email:'never@example.com',name:'Do not publish',owner:true};
  state.profile = Response.json(guest);
  const poll=await begin(github);
  advance(6);
  const {token,...profile}=await poll(200,{owner:true,githubId:121116758});
  assert.match(token,/^[a-f0-9]{64}$/);
  assert.deepEqual(profile,{owner:false,login:guest.login,githubId:guest.id,expiresIn:604800});
  assert.equal(db.prepare('SELECT * FROM owner_sessions').get(),undefined);
  assert.deepEqual({...db.prepare('SELECT * FROM github_sessions').get()},{
    user_id:guest.id,login:guest.login,app:env.GITHUB_CLIENT_ID,
    hash:createHash('sha256').update(token).digest('hex'),expires:state.now+604800000
  });
  await poll(410);
  assert.equal(await owner(token),false);
  await invoke('status',401,token);
  await invoke('logout',401,token);
  advance(12);
  profile.expiresIn-=12;
  assert.deepEqual(await github('status',200,token),profile);
  assert.deepEqual(await identity(token),profile);
  env.GITHUB_CLIENT_ID='other';
  assert.equal(await identity(token),null);
  await github('logout',401,token);
  env.GITHUB_CLIENT_ID='mock-app';
  await github('logout',200,token);
  assert.equal(await identity(token),null);
  await github('status',401,token);
  assert.equal(state.reads,1);
});

test('public and legacy flows recognize a renamed owner, returning only the site alias',async t=>{
  const {begin,advance,state,github,invoke,identity,owner} = fixture(t);
  const expected={owner:true,login:'shuijing',githubId:state.id,expiresIn:604800};
  state.profile=Response.json({id:String(state.id),login:'renamed-handle',email:'hidden@example.com'});
  const poll=await begin(github);
  advance(6);
  const {token,...profile}=await poll();
  assert.deepEqual(profile,expected);
  assert.equal(await owner(token),true);
  assert.deepEqual(await identity(token),expected);
  assert.deepEqual(await invoke('status',200,token),{owner:true,expiresIn:604800});
  await github('logout',200,token);
  assert.equal(await owner(token),false);
  state.profile=null;
  const legacy=await begin();
  advance(6);
  const {token:old,...rest}=await legacy();
  assert.deepEqual(rest,{expiresIn:604800});
  assert.deepEqual(await github('status',200,old),expected);
  await github('logout',200,old);
  await invoke('status',401,old);
});

test('authorization challenges cannot switch between public and legacy modes',async t=>{
  const {invoke,github,state,advance}=fixture(t);
  state.id++;
  const visitor=await github('start'), admin=await invoke('start');
  advance(6);
  await invoke('poll',410,null,visitor);
  await github('poll',410,null,admin);
  assert.equal(state.exchanges,0);
  await invoke('poll',403,null,admin);
  assert.equal((await github('poll',200,null,visitor)).owner,false);
  assert.equal(state.exchanges,2);
});

test('invalid GitHub profiles create no session and consume the challenge',async t=>{
  const {begin,github,state,advance,db}=fixture(t);
  for(const [id,login] of [[0,'ok'],[-1,'x'],[1.1,'x'],[null,'x'],['0121116758','x'],
    ['121116758e0','x'],[Number.MAX_SAFE_INTEGER+1,'x'],[42,null],[42,'a/b'],[42,'a'.repeat(40)]]) {
    state.profile=Response.json({id,login});
    const poll=await begin(github);
    advance(6);
    await poll(502);
    await poll(410);
  }
  assert.equal(db.prepare('SELECT * FROM github_sessions').get(),undefined);
  assert.equal(db.prepare('SELECT * FROM owner_sessions').get(),undefined);
});

test('expired visitor sessions are refused then purged on next login',async t=>{
  const {begin,github,state,advance,identity,db}=fixture(t);
  state.id++;
  const poll=await begin(github);
  advance(6);
  const {token}=await poll();
  advance(604799);
  assert.equal((await identity(token)).expiresIn,1);
  advance(1);
  assert.equal(await identity(token),null);
  await github('status',401,token);
  await begin();
  assert.equal(db.prepare('SELECT * FROM github_sessions').get(),undefined);
});

test('only start uses POST_LIMIT, concurrent polls share the GitHub interval',async t=>{
  const {begin,state,advance,invoke} = fixture(t);
  const poll = await begin();
  state.allowed = false;
  await invoke('start',429);
  state.replies.push({error:'authorization_pending'},{error:'slow_down',interval:13});
  assert.deepEqual(await poll(),{pending:true,interval:6});
  assert.equal(state.exchanges,0);
  advance(6);
  await Promise.all([poll(),poll()]);
  assert.equal(state.exchanges,1);
  advance(6);
  assert.deepEqual(await poll(),{pending:true,interval:13});
  advance(12);
  assert.equal((await poll()).pending,true);
  assert.equal(state.exchanges,2);
  advance(1);
  assert.ok((await poll()).token);
  assert.equal(state.starts,2);
});

test('oversized, forged, cross-app and expired challenge never reach GitHub',async t=>{
  const {begin,advance,env,state} = fixture(t);
  const poll = await begin();
  advance(6);
  await poll(410,{padding:'x'.repeat(1100)});
  await poll(410,{challenge:'0'.repeat(64)});
  env.GITHUB_CLIENT_ID='other';
  await poll(410);
  env.GITHUB_CLIENT_ID='mock-app';
  advance(894);
  await poll(410);
  assert.equal(state.exchanges,0);
});

test('session expires after seven days without sliding renewal',async t=>{
  const {begin,advance,invoke,owner} = fixture(t);
  const poll = await begin();
  advance(6);
  const {token} = await poll();
  advance(604799);
  assert.equal(await owner(token),true);
  advance(1);
  assert.equal(await owner(token),false);
  await invoke('status',401,token);
});

test('GitHub refusal, expiry and network failure consume challenges',async t=>{
  const {begin,advance,state} = fixture(t);
  state.replies.push({error:'access_denied'},{error:'expired_token'},new Error(state.device));
  for (const status of [403,410,502]) {
    const poll = await begin();
    advance(6);
    await poll(status);
    await poll(410);
  }
  assert.equal(state.reads,0);
});

test('4xx pending and slow_down keep the challenge alive until a 2xx exchange',async t=>{
  const {begin,advance,state} = fixture(t);
  state.replies.push(
    Response.json({error:'authorization_pending',error_description:state.device},{status:400}),
    Response.json({error:'slow_down',interval:14},{status:429})
  );
  const poll = await begin();
  advance(6);
  assert.deepEqual(await poll(),{pending:true,interval:6});
  advance(6);
  assert.deepEqual(await poll(),{pending:true,interval:14});
  advance(13);
  assert.deepEqual(await poll(),{pending:true,interval:14});
  assert.equal(state.exchanges,2);
  assert.equal(state.reads,0);
  advance(1);
  assert.ok((await poll()).token);
  assert.equal(state.reads,1);
});

test('only expected OAuth errors pass through on 4xx, never tokens or redirects',async t=>{
  const {begin,advance,state,db} = fixture(t);
  for (const [status,body,expected] of [
    [400,{error:'expired_token'},410],
    [403,{error:'access_denied'},403],
    [302,{error:'authorization_pending'},502],
    [503,{error:'authorization_pending'},502],
    [400,{error:'authorization_pending',access_token:state.access},502],
    [422,{error:state.device,error_description:state.access},502],
    [307,{access_token:state.access},502],
    [403,{access_token:state.access},502],
    [500,{access_token:state.access},502]
  ]) {
    state.replies.push(Response.json(body,{status}));
    const poll = await begin();
    advance(6);
    const {error} = await poll(expected);
    if (expected===502) assert.ok(error.includes('轮询授权失败（HTTP '+status));
    await poll(410);
  }
  assert.equal(state.reads,0);
  assert.equal(db.prepare('SELECT * FROM owner_sessions').get(),undefined);
});

test('safe diagnostics distinguish malformed responses, timeout and profile rejection',async t=>{
  const {begin,advance,state,db} = fixture(t);
  state.replies.push(new Response(state.device,{status:403}),
    new DOMException(state.access,'TimeoutError'), {error:'device_flow_disabled'});
  state.profile = Response.json({id:state.id},{status:403});
  for (const reason of ['HTTP 403，响应格式异常','请求超时','应用未启用设备授权','核验账号失败（HTTP 403']) {
    const poll = await begin();
    advance(6);
    assert.ok((await poll(502)).error.includes(reason));
  }
  assert.equal(state.reads,1);
  assert.equal(db.prepare('SELECT * FROM owner_sessions').get(),undefined);
});

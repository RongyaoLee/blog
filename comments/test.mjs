// Run with node --test comments/test.mjs (Node 22.13+).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {isOwner} from './owner.mjs';
import worker from './worker.mjs';
const db=new DatabaseSync(':memory:');
const origin='https://journal.example';
function d1(database){
  return {
    prepare(sql){
      function bind(...args){
        return {bind,run:()=>database.prepare(sql).run(...args),
          all:()=>({results:database.prepare(sql).all(...args)}),
          first:()=>database.prepare(sql).get(...args)};
      }
      return bind();
    },
    async batch(stmts){
      database.exec('BEGIN');
      try{
        const results=stmts.map(s=>s.all());
        database.exec('COMMIT');
        return results;
      }catch(error){
        database.exec('ROLLBACK');
        throw error;
      }
    }
  };
}
const env={
  SITE_ORIGIN:origin,
  DB:d1(db),
  POST_LIMIT:{limit:async()=>({success:true})}
};
const post={message:'  冬夜的烟花很好看。  ',avatar:309};
function request(body,topic='notes/reopening',opts={}){
  const url=new URL('https://comments.example/comments');
  url.searchParams.set('topic',topic);
  if(opts.before)url.searchParams.set('before',opts.before);
  const headers={origin:opts.origin||origin,'CF-Connecting-IP':'192.0.2.20',
    'User-Agent':opts.ua||'Example Chrome/130.0.1.2 Safari/12.0 Edg/131.0.0.0'};
  if(opts.authorization!==undefined)headers.Authorization=opts.authorization;
  if(body){
    body=JSON.stringify(body);
    headers['Content-Length']=Buffer.byteLength(body);
    headers['Content-Type']='application/json';
  }
  const req=new Request(url,{method:opts.method||(body?'POST':'GET'),headers,body});
  req.cf=opts.cf||{country:'CN',regionCode:'SD',city:'example'};
  return (opts.worker||worker).fetch(req,opts.env||env);
}
test('Publish and read anonymously without returning sensitive headers',async()=>{
  const first=await request(null);
  assert.equal(first.headers.get('Access-Control-Allow-Origin'),origin);
  assert.deepEqual(await first.json(),{items:[],more:false});
  const r=await request({...post,region:'Fake',browser:'Fake'});
  assert.equal(r.status,201);
  const {item}=await r.json();
  assert.equal(item.region,'山东');
  assert.equal(item.browser,'Edge 131');
  assert.equal(item.nickname,'匿名访客');
  assert.equal(item.avatar,309);
  assert.deepEqual((await (await request()).json()).items,[item]);
  assert.deepEqual((await (await request(null,'notes/other')).json()).items,[]);
  assert.doesNotMatch(JSON.stringify(db.prepare('SELECT * FROM comments').all()),/192\.0\.2|Safari|example/);
});
test('Origin, archives, duplicate requests and spam',async()=>{
  assert.equal((await request(null,undefined,{method:'OPTIONS'})).status,204);
  assert.equal((await request(post,'old/post/article')).status,400);
  assert.equal((await request(post,undefined,{origin:'https://other.example'})).status,403);
  assert.equal((await request(post)).status,409);
  assert.equal((await request({...post,website:'bot'})).status,400);
  assert.equal((await request({...post,nickname:'水镜'})).status,400);
  assert.equal((await request({message:' '})).status,400);
  assert.equal((await request({message:'x'.repeat(1001)})).status,400);
  const capped={...env,POST_LIMIT:{limit:async()=>({success:false})}};
  assert.equal((await request(post,undefined,{env:capped})).status,429);
});
test('Paging, moderation and browser detection',async()=>{
  for(let i=1;i<=21;i++){
    const r=await request({message:'新的一页 '+i,nickname:'小鱼'},'notes/snow',{
      ua:'Mozilla/5.0 Version/18.2 Safari/605.1',cf:{country:'JP',regionCode:'13'}});
    assert.equal(r.status,201);
  }
  const {items,more}=await(await request(null,'notes/snow')).json();
  assert.equal(items.length,20);assert.equal(more,true);
  assert.equal(items[0].browser,'Safari 18');assert.equal(items[0].region,'日本');
  assert.equal(items[0].nickname,'小鱼');
  assert.equal((await(await request(null,'notes/snow',{before:items.at(-1).id})).json()).items.length,1);
  db.prepare('UPDATE comments SET hidden=1 WHERE id=?').run(items[0].id);
  assert.equal((await(await request(null,'notes/snow')).json()).more,false);
});

test('Emoji, combined characters and text symbols survive a round trip', async () => {
  const message='👩🏻‍💻 ✨ 🏳️‍🌈 ☕ (｡•ᴗ•｡) ♡';
  const saved=await request({message},'notes/symbols');
  assert.equal(saved.status,201);
  const {items}=await (await request(null,'notes/symbols')).json();
  assert.equal(items[0].message,message);
});

const endpoint=origin+'/api/comments?topic=notes/site';
function siteRequest({url=endpoint,headers={},body,method=body?'POST':'GET'}={}) {
  return worker.fetch(new Request(url,{method,headers,body,duplex:'half'}),env);
}
const jsonHeaders={origin,'Content-Type':'application/json; charset=utf-8'};
test('Same-origin GET without Origin is read-only, with exact path and host',async()=>{
  const r=await siteRequest();
  assert.equal(r.status,200);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'),null);
  assert.deepEqual(await r.json(),{items:[],more:false});
  for(const suffix of ['/','-extra','/other'])
    assert.equal((await siteRequest({url:origin+'/api/comments'+suffix})).status,404);
  assert.equal((await siteRequest({url:origin+'/comments',headers:{origin}})).status,404);
  assert.equal((await siteRequest({url:'https://comments.example/api/comments',headers:{origin}})).status,404);
  assert.equal((await siteRequest({headers:{'Sec-Fetch-Site':'cross-site'}})).status,403);
  assert.equal((await siteRequest({method:'OPTIONS'})).status,403);
  assert.equal((await siteRequest({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(post)})).status,403);
});
test('Both routes reject foreign and opaque origins, legacy always requires Origin',async()=>{
  for(const url of [endpoint,'https://comments.example/comments?topic=notes/site']){
    for(const value of ['null','https://other.example','',...(url===endpoint?[]:[undefined])]){
      const headers={'Content-Type':'application/json'};
      if(value!==undefined)headers.origin=value;
      for(const body of [undefined,JSON.stringify(post)])
        assert.equal((await siteRequest({url,headers,body})).status,403);
    }
  }
});
test('Same-origin JSON writes without Content-Length preserve emoji and avatar across routes',async()=>{
  const data={message:'👩🏻‍💻 ✨ (｡•ᴗ•｡) ♡',avatar:2147483647};
  const body=JSON.stringify(data);
  assert.equal((await siteRequest({body,headers:{origin}})).status,415);
  assert.equal((await siteRequest({body:'{',headers:jsonHeaders})).status,400);
  assert.equal((await siteRequest({body:JSON.stringify({...data,website:'bot'}),headers:jsonHeaders})).status,400);
  const saved=await siteRequest({body,headers:jsonHeaders});
  assert.equal(saved.status,201);
  const {item}=await saved.json();
  assert.equal(item.message,data.message);
  assert.equal(item.avatar,data.avatar);
  for(const response of [await siteRequest(),await siteRequest({headers:{origin}}),await request(null,'notes/site')])
    assert.deepEqual((await response.json()).items,[item]);
  assert.equal((await siteRequest({body,headers:jsonHeaders})).status,409);
});
test('Streaming body limit counts bytes across chunks even with an understated length',async()=>{
  const json=JSON.stringify({message:'冬日❄️'});
  const bytes=Buffer.from(json+' '.repeat(8192-Buffer.byteLength(json)));
  for(const headers of [jsonHeaders,{...jsonHeaders,'Content-Length':'1'}]){
    const body=new ReadableStream({start(controller){
      controller.enqueue(bytes);
      controller.enqueue(new Uint8Array([32]));
      controller.close();
    }});
    const r=await siteRequest({body,headers});
    assert.equal(r.status,413);
    assert.match((await r.json()).error,/8192/);
  }
  assert.equal((await siteRequest({headers:{...jsonHeaders,'Content-Length':'8193'},body:json})).status,413);
  assert.equal((await siteRequest({headers:jsonHeaders,body:bytes})).status,201);
});

const wall='christmas/2026';
test('Christmas wishes only expose public fields across both routes',async()=>{
  const url=origin+'/api/comments?topic='+wall;
  assert.deepEqual(await (await siteRequest({url})).json(),{items:[],more:false});
  const data={message:'🎄'.repeat(80),avatar:5,browser:'Chrome',region:'SD'};
  const saved=await request(data,wall);
  assert.equal(saved.status,201);
  const {item}=await saved.json();
  assert.deepEqual(item,{id:item.id,message:data.message,nickname:'匿名访客',created:item.created,avatar:5});
  assert.deepEqual({...db.prepare('SELECT browser,region FROM comments WHERE id=?').get(item.id)},
    {browser:'',region:''});
  assert.deepEqual(await (await siteRequest({url})).json(),{items:[item],more:false});
  assert.equal((await request(data,wall)).status,409);
  assert.equal((await request(data,'notes/christmas')).status,201);
  const nickname='👩🏻‍💻'.repeat(12);
  const result=await siteRequest({url,headers:jsonHeaders,body:JSON.stringify({nickname,message:'平安夜',avatar:0})});
  assert.equal(result.status,201);
  const {items}=await (await request(null,wall)).json();
  assert.equal(items.length,2);
  assert.equal(items[0].nickname,nickname);
  assert.equal(items[0].avatar,0);
});
test('Christmas validation, origin, spam and throttling',async()=>{
  assert.equal((await request(null,'christmas/2025')).status,400);
  assert.equal((await request(post,wall,{origin:'null'})).status,403);
  const capped={...env,POST_LIMIT:{limit:async()=>({success:false})}};
  assert.equal((await request(post,wall,{env:capped})).status,429);
  for(const bad of [{message:'🎄'.repeat(81)},{message:'\u200b'},{message:42},{nickname:'好'.repeat(13)},
    {nickname:123},{nickname:'管理员'},{message:'https://example.org'},{nickname:'www.example.org'},{website:'bot'}])
    assert.equal((await request({...post,...bad},wall)).status,400);
});
test('Christmas wall returns only the newest 60 visible wishes, with valid ornament colors',async()=>{
  for(let i=0;i<62;i++){
    const saved=await request({message:'祝福 '+i,avatar:[-1,6,1.5,'2',null,undefined][i%6]},wall);
    assert.equal(saved.status,201);
    const {item}=await saved.json();
    assert.ok(Number.isInteger(item.avatar)&&item.avatar>=0&&item.avatar<=5);
    if(i===60)db.prepare('UPDATE comments SET hidden=1 WHERE id=?').run(item.id);
  }
  const {items,more}=await (await request(null,wall,{before:1})).json();
  assert.equal(more,false);
  assert.equal(items.length,60);
  assert.equal(items[0].message,'祝福 61');
  assert.equal(items[1].message,'祝福 59');
  assert.equal(items.at(-1).message,'祝福 1');
});

test('Old databases retain rows and accept replies even with competing migrations',async()=>{
  for(const race of [false,true,'existing-replies']){
    const old=new DatabaseSync(':memory:');
    old.exec(`CREATE TABLE comments(id INTEGER PRIMARY KEY AUTOINCREMENT,topic TEXT NOT NULL,
      nickname TEXT NOT NULL,message TEXT NOT NULL,avatar INTEGER NOT NULL,browser TEXT NOT NULL,
      region TEXT NOT NULL,created INTEGER NOT NULL,hidden INTEGER NOT NULL DEFAULT 0);
      INSERT INTO comments VALUES(17,'notes/old','访客','旧留言',3,'','',10,0),
        (18,'notes/old','匿名','旧隐藏留言',2,'','',11,1),
        (19,'christmas/2026','匿名','祝福',1,'','',12,0)`);
    if(race==='existing-replies')old.exec('ALTER TABLE comments ADD COLUMN reply_to INTEGER');
    const DB=d1(old);
    const prepare=DB.prepare;
    let attempts=0;
    DB.prepare=sql=>{
      if(sql.startsWith('ALTER TABLE')){
        attempts++;
        if(race===true)old.exec(sql);
      }
      return prepare(sql);
    };
    const {default:isolated}=await import('./worker.mjs?migration='+race);
    const opts={worker:isolated,env:{...env,DB}};
    const {items}=await (await request(null,'notes/old',opts)).json();
    assert.deepEqual(items,[{id:17,nickname:'访客',message:'旧留言',avatar:3,browser:'',region:'',created:10,reply:null,isOwner:false}]);
    assert.equal(old.prepare('SELECT count(*) AS n FROM comments WHERE is_owner IS NULL').get().n,3);
    assert.equal(old.prepare('SELECT count(*) AS n FROM comments WHERE reply_to IS NULL').get().n,3);
    const saved=await request({message:'新回复',replyTo:17},'notes/old',opts);
    assert.equal(saved.status,201);
    assert.equal((await saved.json()).item.id,20);
    assert.equal(old.prepare('SELECT reply_to FROM comments WHERE id=20').get().reply_to,17);
    assert.equal(attempts,race==='existing-replies'?3:4);
    assert.equal(old.prepare('SELECT count(*) AS n FROM comments WHERE github_id IS NULL AND github_login IS NULL').get().n,4);
    old.close();
  }
});

test('Replies quote one level only and disappear from quotes on moderation or deletion',async()=>{
  const topic='notes/replies';
  async function publish(data){
    const saved=await request(data,topic);
    assert.equal(saved.status,201);
    return (await saved.json()).item;
  }
  const parent=await publish({nickname:'原作者',message:'🎄'.repeat(101),replyTo:null});
  assert.equal(parent.reply,null);
  const child=await publish({message:'同意',replyTo:parent.id,reply:{nickname:'假名'}});
  assert.deepEqual(child.reply,{id:parent.id,nickname:parent.nickname,message:'🎄'.repeat(100),isOwner:false});
  const nested=await publish({message:'谢谢',replyTo:child.id});
  assert.deepEqual(nested.reply,{id:child.id,nickname:'匿名访客',message:'同意',isOwner:false});
  const read=async()=> (await (await request(null,topic)).json()).items;
  assert.deepEqual(await read(),[nested,child,parent]);
  assert.equal((await request({message:'同意',replyTo:parent.id},topic)).status,409);
  db.prepare('UPDATE comments SET hidden=1 WHERE id=?').run(parent.id);
  assert.deepEqual(await read(),[nested,{...child,reply:{id:parent.id}}]);
  assert.equal((await request({message:'不同意',replyTo:parent.id},topic)).status,400);
  db.prepare('DELETE FROM comments WHERE id=?').run(child.id);
  assert.deepEqual(await read(),[{...nested,reply:{id:child.id}}]);
});

test('Older parents span page boundaries without repeating, disclosing hidden text or changing the cursor',async()=>{
  const topic='notes/older-parents';
  async function publish(message,replyTo){
    const saved=await request({message,replyTo},topic);
    assert.equal(saved.status,201);
    return (await saved.json()).item;
  }
  const root=await publish('原始留言');
  const child=await publish('父评论',root.id);
  for(let i=0;i<22;i++)await publish('中间留言 '+i);
  const one=await publish('第一条回复',child.id);
  const two=await publish('第二条回复',child.id);
  const read=async before=>(await request(null,topic,{before})).json();
  const first=await read();
  assert.equal(first.more,true);
  assert.equal(first.items.length,20);
  assert.deepEqual(first.items.slice(0,2),[two,one]);
  assert.deepEqual(first.parents,[child,root]);
  const next=await read(first.items.at(-1).id);
  assert.equal(next.more,false);
  assert.equal(next.items.length,6);
  assert.deepEqual(next.items.slice(-2),[child,root]);
  db.prepare('UPDATE comments SET hidden=1 WHERE id=?').run(root.id);
  assert.deepEqual((await read()).parents,[{...child,reply:{id:root.id}}]);
  db.prepare('UPDATE comments SET hidden=1 WHERE id=?').run(child.id);
  const hidden=await read();
  assert.equal(hidden.parents,undefined);
  assert.deepEqual(hidden.items[0].reply,{id:child.id});
  assert.doesNotMatch(JSON.stringify(hidden),/原始留言|父评论/);
});

test('Reject invalid, missing, foreign and wish targets without inserting a row',async()=>{
  const topic='notes/target';
  const {item}=await (await request({message:'另一篇'},'notes/other')).json();
  const {item:w}=await (await request({message:'节日问候'},wall)).json();
  const count=()=>db.prepare('SELECT count(*) AS n FROM comments').get().n;
  const before=count();
  for(const replyTo of [0,-1,'1',false,{},[],1.5,2**53,999999,item.id,w.id]){
    const r=await request({message:'测试回复',replyTo},topic);
    assert.equal(r.status,400);
    assert.deepEqual(await r.json(),{error:'无法回复这条留言，请刷新后重试。'});
  }
  for(const replyTo of [null,item.id,w.id])
    assert.equal((await request({message:'祝福回复',replyTo},wall)).status,400);
  assert.equal(count(),before);
});

test('No visitor-supplied fields, avatar or reserved nickname grant owner identity',async()=>{
  const topic='notes/impersonation';
  for(const nickname of ['站主','站 主','站\u200b长','ShUi JING','【水 镜】','ｓｈｕｉｊｉｎｇ','shuijing ✓','博\u200d主','A D M I N','水镜（站主）']){
    const result=await request({nickname,message:'不能冒充',isOwner:true},topic);
    assert.equal(result.status,400,nickname);
  }
  const result=await request({nickname:'小明',message:'访客',isOwner:true,owner:true,is_owner:1,avatar:0,
    githubId:1,githubLogin:'spoof',github_id:1,github_login:'spoof'},topic);
  assert.equal(result.status,201);
  const {item}=await result.json();
  assert.equal(item.isOwner,false);
  assert.equal(item.nickname,'小明');
  assert.equal('is_owner' in item,false);
  assert.doesNotMatch(JSON.stringify(item),/github/i);
  assert.equal(db.prepare('SELECT is_owner FROM comments WHERE id=?').get(item.id).is_owner,0);
});

test('GitHub authentication requires trusted, unambiguous JSON POSTs',async()=>{
  const url=origin+'/api/comments?github=start';
  assert.equal((await siteRequest({url})).status,405);
  assert.equal((await siteRequest({url,body:'{}',headers:{origin}})).status,415);
  assert.equal((await siteRequest({url,body:'{}',headers:{...jsonHeaders,origin:'https://other.example'}})).status,403);
  for(const query of ['&owner=start','&github=poll','&moderate=delete','&topic='+wall,'oops'])
    assert.equal((await siteRequest({url:url+query,body:'{}',headers:jsonHeaders})).status,400);
});

test('GitHub visitors use verified profiles on both routes and can reply but never moderate',async()=>{
  const topic='notes/github';
  const configured={...env,GITHUB_CLIENT_ID:'test'};
  const token='c'.repeat(64),authorization='Bearer '+token;
  const headers={...jsonHeaders,Authorization:authorization};
  const primary=origin+'/api/comments',backup='https://comments.example/comments';
  const call=(base,query,data={})=>worker.fetch(new Request(base+'?'+query,{
    method:'POST',headers,body:JSON.stringify(data)
  }),configured);
  const opts={env:configured,authorization};
  const login='an-example-github-user-with-a-long-name';
  const hash=createHash('sha256').update(token).digest('hex');
  assert.equal((await call(primary,'github=status')).status,401);
  db.prepare('INSERT INTO github_sessions(hash,app,user_id,login,expires) VALUES(?,?,?,?,?)')
    .run(hash,'test',12345,login,Date.now()+60000);
  for(const base of [primary,backup]){
    const status=await call(base,'github=status');
    assert.equal(status.status,200);
    assert.equal(status.headers.get('Cache-Control'),'no-store');
    const profile=await status.json();
    assert.equal(profile.owner,false);
    assert.equal(profile.login,login);
    assert.equal(profile.githubId,12345);
    assert.equal((await call(base,'owner=status')).status,401);
    assert.equal((await call(base,'owner=logout')).status,401);
  }
  const forged={isOwner:true,owner:true,githubId:2,githubLogin:'not-me',github_id:2,github_login:'not-me'};
  const posted=await call(primary,'topic='+topic,{message:'登录后发表',...forged});
  assert.equal(posted.status,201);
  const {item}=await posted.json();
  assert.equal(item.isOwner,false);
  assert.equal(item.nickname,login);
  assert.equal(item.githubLogin,login);
  assert.equal(item.githubId,12345);
  assert.doesNotMatch(JSON.stringify(item),/github_|not-me|Bearer|expiresIn|token/);
  const {item:reply}=await (await request({message:'回复',nickname:'小伙伴',replyTo:item.id},topic,opts)).json();
  assert.equal(reply.nickname,'小伙伴');
  assert.equal(reply.githubLogin,login);
  assert.equal(reply.githubId,12345);
  assert.equal(reply.reply.id,item.id);
  assert.equal(reply.isOwner,false);
  for(const nickname of ['站主','shuijing','x'.repeat(21)])
    assert.equal((await request({nickname,message:'假冒'},topic,opts)).status,400);
  for(const base of [primary,backup]){
    for(const action of ['delete','restore'])
      assert.equal((await call(base,'topic='+topic+'&moderate='+action,{id:item.id})).status,403);
  }
  assert.equal((await request({message:'祝福'},wall,opts)).status,400);
  assert.equal((await call(backup,'github=logout')).status,200);
  assert.equal((await call(primary,'github=status')).status,401);
  assert.equal((await request({message:'不能回落匿名'},topic,opts)).status,401);
  assert.deepEqual((await (await request(null,topic)).json()).items,[reply,item]);
});

test('Owner endpoints require trusted JSON POST and support Authorization preflight',async()=>{
  const url=origin+'/api/comments?owner=start';
  const preflight=await siteRequest({url,method:'OPTIONS',headers:{origin}});
  assert.equal(preflight.status,204);
  assert.match(preflight.headers.get('Access-Control-Allow-Headers'),/Authorization/i);
  assert.equal((await siteRequest({url})).status,405);
  assert.equal((await siteRequest({url,method:'DELETE',headers:jsonHeaders})).status,405);
  assert.equal((await siteRequest({url,body:'{}',headers:{origin}})).status,415);
  assert.equal((await siteRequest({url,body:'{}',headers:{...jsonHeaders,origin:'null'}})).status,403);
  assert.equal((await siteRequest({url:url+'x',body:'{}',headers:jsonHeaders})).status,400);
  assert.equal((await siteRequest({url:url+'&topic='+wall,body:'{}',headers:jsonHeaders})).status,400);
});

test('Server-owned identity survives replies, logout fails closed, Christmas stays independent',async()=>{
  const topic='notes/owner';
  const configured={...env,GITHUB_CLIENT_ID:'test'};
  const token='a'.repeat(64);
  const authorization='Bearer '+token;
  const opts={env:configured,authorization};
  const headers={...jsonHeaders,Authorization:authorization};
  const primary=origin+'/api/comments';
  const legacy='https://comments.example/comments';
  async function action(base,name){
    const r=await worker.fetch(new Request(base+'?owner='+name,{method:'POST',headers,body:'{}'}),configured);
    assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);
    assert.equal(r.headers.get('Cache-Control'),'no-store');
    return r;
  }
  // A local D1 session fixture exercises the real verifier without a GitHub login.
  assert.equal(await isOwner(new Request(primary,{headers}),configured),false);
  db.prepare('INSERT INTO owner_sessions(hash,app,expires) VALUES(?,?,?)')
    .run(createHash('sha256').update(token).digest('hex'),'test',Date.now()+60000);
  assert.equal((await action(primary,'status')).status,200);
  assert.equal((await action(legacy,'status')).status,200);
  const root=await request({nickname:'不公开',avatar:88,message:'站主留言',isOwner:false},topic,opts);
  assert.equal(root.status,201);
  const {item}=await root.json();
  assert.equal(item.nickname,'shuijing');
  assert.equal(item.avatar,0);
  assert.equal(item.isOwner,true);
  assert.equal(item.reply,null);
  assert.doesNotMatch(JSON.stringify(item),/不公开|is_owner|Bearer/);
  const {item:guest}=await (await request({message:'访客回复',replyTo:item.id},topic)).json();
  assert.deepEqual(guest.reply,{id:item.id,nickname:'shuijing',message:item.message,isOwner:true});
  const {item:reply}=await (await request({message:'站主回复',replyTo:guest.id},topic,opts)).json();
  assert.equal(reply.isOwner,true);
  assert.equal(reply.reply.isOwner,false);
  const read=async()=> (await (await request(null,topic)).json()).items;
  assert.deepEqual(await read(),[reply,guest,item]);
  db.prepare('UPDATE comments SET hidden=1 WHERE id=?').run(item.id);
  assert.deepEqual((await read())[1].reply,{id:item.id});
  assert.equal((await request({message:'独立祝福'},wall,opts)).status,400);
  assert.equal((await action(legacy,'logout')).status,200);
  assert.equal((await action(primary,'status')).status,401);
  for(const value of [authorization,'','invalid']){
    const r=await request({message:'失效后不能代发'},topic,{...opts,authorization:value});
    assert.equal(r.status,401);
    assert.match((await r.json()).error,/登录/);
  }
  assert.equal((await read()).length,2);
});

test('Only authenticated owners can hide and restore a comment or reply in its own thread',async()=>{
  const topic='notes/moderate';
  const configured={...env,GITHUB_CLIENT_ID:'test'};
  const token='b'.repeat(64);
  const headers={...jsonHeaders,Authorization:'Bearer '+token};
  const primary=origin+'/api/comments';
  const legacy='https://comments.example/comments';
  await isOwner(new Request(primary,{headers}),configured);
  db.prepare('INSERT INTO owner_sessions(hash,app,expires) VALUES(?,?,?)')
    .run(createHash('sha256').update(token).digest('hex'),'test',Date.now()+60000);
  async function publish(data,thread=topic){
    const saved=await request(data,thread);
    assert.equal(saved.status,201);
    return (await saved.json()).item;
  }
  const root=await publish({message:'原文',nickname:'第一位'});
  const child=await publish({message:'回复原文',replyTo:root.id});
  const nested=await publish({message:'第三条',replyTo:child.id});
  const wish=await publish({message:'保留祝福'},wall);
  const read=async()=> (await (await request(null,topic)).json()).items;
  function moderate(id,action='delete',options={}){
    const url=(options.base||primary)+'?topic='+(options.topic||topic)+'&moderate='+action;
    const method=options.method||'POST';
    return worker.fetch(new Request(url,{method,headers:options.headers||headers,
      body:method==='GET'?undefined:JSON.stringify({id,...options.extra})}),configured);
  }
  for(const action of ['delete','restore']){
    for(const unauthorized of [jsonHeaders,{...jsonHeaders,Authorization:'Bearer invalid'}])
      assert.equal((await moderate(root.id,action,{headers:unauthorized})).status,401);
    assert.equal((await moderate(root.id,action,{headers:{...headers,origin:'https://other.example'}})).status,403);
    assert.equal((await moderate(root.id,action,{method:'GET'})).status,405);
    assert.equal((await moderate(root.id,action,{headers:{...headers,'Content-Type':'text/plain'}})).status,415);
    assert.equal((await moderate(root.id,action,{topic:'notes/elsewhere'})).status,404);
    assert.equal((await moderate(wish.id,action,{topic:wall})).status,400);
    assert.equal((await moderate(wish.id,action)).status,404);
  }
  for(const action of ['erase','delete&owner=status','delete&moderate=restore','delete&topic=notes/other'])
    assert.equal((await moderate(root.id,action)).status,400);
  for(const bad of [-1,0,null,'1',0.5,Number.MAX_SAFE_INTEGER+1])
    assert.equal((await moderate(bad)).status,400);
  assert.equal((await moderate(root.id,'delete',{extra:{isOwner:true}})).status,400);
  assert.equal(db.prepare('SELECT hidden FROM comments WHERE id=?').get(wish.id).hidden,0);
  assert.deepEqual(await read(),[nested,child,root]);
  async function change(id,action,base){
    const result=await moderate(id,action,{base});
    assert.equal(result.status,200);
    assert.deepEqual(await result.json(),{ok:true});
  }
  await change(root.id,'delete',primary);
  assert.deepEqual(await read(),[nested,{...child,reply:{id:root.id}}]);
  assert.equal((await moderate(root.id,'restore',{headers:jsonHeaders})).status,401);
  assert.equal((await request({message:'隐藏期间',replyTo:root.id},topic)).status,400);
  await change(child.id,'delete',legacy);
  assert.deepEqual(await read(),[{...nested,reply:{id:child.id}}]);
  await change(child.id,'restore',primary);
  assert.deepEqual(await read(),[nested,{...child,reply:{id:root.id}}]);
  await change(root.id,'restore',legacy);
  assert.deepEqual(await read(),[nested,child,root]);
});

const subscribeURL=origin+'/api/comments?subscribe=1';
const subscriber='mail+test@example.org';
function signup(data={email:subscriber,website:''},opts={}){
  return worker.fetch(new Request(opts.url??subscribeURL,{
    method:'POST',headers:{...jsonHeaders,...opts.headers},body:opts.body??JSON.stringify(data)
  }),{SITE_ORIGIN:origin,POST_LIMIT:opts.limit??env.POST_LIMIT});
}

test('Email subscriptions send only a fixed feed and address, without D1, session headers, browser redirects or email echoes',async t=>{
  const calls=[],keys=[];
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    calls.push({url,init});
    return Response.json({title:'An email confirmation has been sent to '+subscriber+'.',
      detail:'Please check your inbox (and your spam folder).'});
  });
  const result=await signup({email:'  '+subscriber+' ',website:''},{
    headers:{'CF-Connecting-IP':'192.0.2.11',Cookie:'private=value','User-Agent':'private'},
    limit:{limit:async({key})=>{keys.push(key);return {success:true}}}
  });
  assert.equal(result.status,200);
  assert.equal(result.headers.get('Cache-Control'),'no-store');
  assert.deepEqual(await result.json(),{ok:true});
  assert.deepEqual(keys,['subscribe:192.0.2.11']);
  assert.equal(calls.length,1);
  const {url,init}=calls[0];
  assert.equal(url.origin+url.pathname,'https://simple-newsletter.com/v1/subscriptions/');
  assert.deepEqual([...url.searchParams],[['uri','https://shuijing.win/index.xml'],['email',subscriber]]);
  assert.deepEqual(init.headers,{Accept:'application/json'});
  assert.equal(init.method,'GET');
  assert.equal(init.credentials,'omit');
  assert.equal(init.redirect,'error');
  assert.equal(init.cache,'no-store');
  assert.ok(init.signal instanceof AbortSignal);
});

test('Subscriptions reject foreign, ambiguous, invalid, oversize and throttled requests before fetching',async t=>{
  const spy=t.mock.method(globalThis,'fetch',async()=>{throw new Error('Unexpected provider call')});
  for(const suffix of ['&topic=notes/site','&moderate=delete','&owner=start','&github=logout',
                       '&subscribe=1','&email=other','&uri=https://other.example']){
    assert.equal((await signup(undefined,{url:subscribeURL+suffix})).status,400);
  }
  assert.equal((await signup(undefined,{url:subscribeURL.slice(0,-1)+'0'})).status,400);
  assert.equal((await signup(undefined,{url:'https://comments.example/comments?subscribe=1'})).status,403);
  assert.equal((await siteRequest({url:subscribeURL})).status,405);
  assert.equal((await signup(undefined,{headers:{origin:'https://other.example'}})).status,403);
  assert.equal((await signup(undefined,{headers:{Authorization:'Bearer ignored'}})).status,400);
  assert.equal((await signup(undefined,{headers:{'Content-Type':'text/plain'}})).status,415);
  assert.equal((await signup(undefined,{headers:{'Content-Length':'1025'}})).status,413);
  assert.equal((await signup({email:'你'.repeat(360)},{headers:{'Content-Length':'1'}})).status,413);
  assert.equal((await signup(undefined,{body:'{'})).status,400);
  for(const email of [undefined,null,[],42,'','.abc@example.org','a@host','mail@example..org',
    'a'.repeat(65)+'@example.org','name@example.org\r\n','one@example.org,two@example.org']){
    assert.equal((await signup({email})).status,400);
  }
  for(const extra of [{website:'bot'},{uri:'https://other.example'},{message:'text'},{redirect:true}]){
    assert.equal((await signup({email:subscriber,...extra})).status,400);
  }
  assert.equal((await signup(undefined,{limit:{limit:async()=>({success:false})}})).status,429);
  assert.equal(spy.mock.callCount(),0);
});

test('Subscriptions conceal existing membership, reject bad responses and never replay a pending write',async t=>{
  let response;
  const spy=t.mock.method(globalThis,'fetch',async()=>response());
  const error=detail=>()=>Response.json({title:'Error: Invalid data',detail},{status:400});
  for(const [send,expected] of [
    [()=>Response.json({title:'Subscription requested',detail:'Please check your email'}),200],
    [error('You are already subscribed to this feed.'),200],
    [error('Subscription already active'),200],
    [error('Invalid email address'),400],
    [error('Too many requests. Please wait a minute and try again.'),429],
    [()=>new Response(null,{status:429}),429],
    [error('Failed to load '+subscriber),503],
    [()=>new Response(subscriber,{status:500}),503],
    [()=>Response.redirect('https://other.example/'),503],
    [()=>new Response('<html>'+subscriber+'</html>'),503],
    [()=>Response.json({title:'Success',detail:subscriber}),503],
    [()=>Response.json({title:'Subscription requested',detail:'a'.repeat(5000)}),503],
    [()=>new Response('{',{headers:{'Content-Type':'application/json'}}),503],
    [()=>{throw new Error('Timeout: '+subscriber)},503]
  ]){
    response=send;
    const before=spy.mock.callCount();
    const r=await signup();
    assert.equal(spy.mock.callCount(),before+1);
    assert.equal(r.status,expected);
    const data=await r.json();
    if(expected===200)assert.deepEqual(data,{ok:true});
    else{
      assert.deepEqual(Object.keys(data),['error']);
      assert.match(data.error,/[\u4e00-\u9fa5]/);
      assert.ok(!data.error.includes(subscriber));
    }
  }
});

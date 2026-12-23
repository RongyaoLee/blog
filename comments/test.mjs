// Run with node --test comments/test.mjs (Node 22.13+).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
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
  for(const race of [false,true]){
    const old=new DatabaseSync(':memory:');
    old.exec(`CREATE TABLE comments(id INTEGER PRIMARY KEY AUTOINCREMENT,topic TEXT NOT NULL,
      nickname TEXT NOT NULL,message TEXT NOT NULL,avatar INTEGER NOT NULL,browser TEXT NOT NULL,
      region TEXT NOT NULL,created INTEGER NOT NULL,hidden INTEGER NOT NULL DEFAULT 0);
      INSERT INTO comments VALUES(17,'notes/old','访客','旧留言',3,'','',10,0),
        (18,'notes/old','匿名','旧隐藏留言',2,'','',11,1),
        (19,'christmas/2026','匿名','祝福',1,'','',12,0)`);
    const DB=d1(old);
    const prepare=DB.prepare;
    let attempts=0;
    DB.prepare=sql=>{
      if(sql.startsWith('ALTER TABLE')){
        attempts++;
        if(race)old.exec('ALTER TABLE comments ADD COLUMN reply_to INTEGER');
      }
      return prepare(sql);
    };
    const {default:isolated}=await import('./worker.mjs?migration='+race);
    const opts={worker:isolated,env:{...env,DB}};
    const {items}=await (await request(null,'notes/old',opts)).json();
    assert.deepEqual(items,[{id:17,nickname:'访客',message:'旧留言',avatar:3,browser:'',region:'',created:10,reply:null}]);
    assert.equal(old.prepare('SELECT count(*) AS n FROM comments WHERE reply_to IS NULL').get().n,3);
    const saved=await request({message:'新回复',replyTo:17},'notes/old',opts);
    assert.equal(saved.status,201);
    assert.equal((await saved.json()).item.id,20);
    assert.equal(old.prepare('SELECT reply_to FROM comments WHERE id=20').get().reply_to,17);
    assert.equal(attempts,1);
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
  assert.deepEqual(child.reply,{id:parent.id,nickname:parent.nickname,message:'🎄'.repeat(100)});
  const nested=await publish({message:'谢谢',replyTo:child.id});
  assert.deepEqual(nested.reply,{id:child.id,nickname:'匿名访客',message:'同意'});
  const read=async()=> (await (await request(null,topic)).json()).items;
  assert.deepEqual(await read(),[nested,child,parent]);
  assert.equal((await request({message:'同意',replyTo:parent.id},topic)).status,409);
  db.prepare('UPDATE comments SET hidden=1 WHERE id=?').run(parent.id);
  assert.deepEqual(await read(),[nested,{...child,reply:{id:parent.id}}]);
  assert.equal((await request({message:'不同意',replyTo:parent.id},topic)).status,400);
  db.prepare('DELETE FROM comments WHERE id=?').run(child.id);
  assert.deepEqual(await read(),[{...nested,reply:{id:child.id}}]);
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

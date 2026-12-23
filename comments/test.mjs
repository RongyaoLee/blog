// Run with node --test comments/test.mjs (Node 22.13+).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.mjs';
const db=new DatabaseSync(':memory:');
const origin='https://journal.example';
const env={
  SITE_ORIGIN:origin,
  DB:{
    prepare(sql){
      return {run:()=>db.prepare(sql).run(),bind(...args){
        const statement=db.prepare(sql);
        return {all:()=>({results:statement.all(...args)}),first:()=>statement.get(...args)};
      }};
    },
    async batch(stmts){return stmts.map(s=>s.run())}
  },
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
  return worker.fetch(req,opts.env||env);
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

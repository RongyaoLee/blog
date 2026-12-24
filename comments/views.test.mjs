// Run with node comments/views.test.mjs. All requests stay in local SQLite.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.mjs';
import {isTrackedPage} from './views.mjs';

const origin='https://shuijing.win',url=origin+'/api/comments';
const backup='https://shuijing-comments-edge.pages.dev/comments';
const zero={total:0,today:0,page:0};
function fixture(){
  const db=new DatabaseSync(':memory:');
  const DB={prepare(sql){
    function bind(...args){
      return {bind,run:()=>db.prepare(sql).run(...args),
        all:()=>({results:db.prepare(sql).all(...args)})};
    }
    return bind();
  }};
  const limits=[];
  const env={DB,SITE_ORIGIN:origin,
    VISIT_LIMIT:{limit:async({key})=>{limits.push(key);return {success:true}}},
    POST_LIMIT:{limit:async()=>{throw Error('must not share comment limit')}}};
  function request(page='home',options={}){
    const {method='POST',headers={},suffix='',base=url,body}=options;
    const h=new Headers({'CF-Connecting-IP':'192.0.2.3','User-Agent':'Mozilla/5.0',...headers});
    if(options.origin!==null)h.set('Origin',options.origin||origin);
    const req=new Request(base+'?views='+encodeURIComponent(page)+suffix,{method,body,headers:h});
    return worker.fetch(req,env);
  }
  async function read(page='home'){
    const r=await request(page,{method:'GET',origin:null});
    assert.equal(r.status,200);
    assert.equal(r.headers.get('Cache-Control'),'no-store');
    return r.json();
  }
  return {db,env,limits,request,read};
}

test('first GET never writes, POST increments site and one published page, counts persist',async()=>{
  const {request,read,db,env}=fixture();
  assert.deepEqual(await read(),zero);
  assert.equal(db.prepare('SELECT count(*) AS n FROM sqlite_master').get().n,0);
  const pages=['home','archive/','tools/','about/','subscribe/','old/','pixel/','christmas/',
    'fireworks.html','notes/reopening/','tools/quicktype/','tools/zhixu/'];
  for(const [i,page] of pages.entries()){
    assert.equal(isTrackedPage(page),true);
    const r=await request(page,{headers:{'Content-Length':'0'}});
    assert.equal(r.status,200);
    assert.deepEqual(await r.json(),{total:i+1,today:i+1,page:1});
  }
  env.DB={...env.DB};
  const n=pages.length;
  assert.deepEqual(await read('notes/reopening/'),{total:n,today:n,page:1});
  const r=await request('tools/quicktype/',{base:backup,body:''});
  assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);
  assert.deepEqual(await r.json(),{total:n+1,today:n+1,page:2});
  assert.deepEqual(await read(),{total:n+1,today:n+1,page:1});
  const rows=db.prepare('SELECT * FROM journal_views').all();
  assert.equal(rows.length,n+1);
  assert.doesNotMatch(JSON.stringify(rows),/192\.0\.2|Mozilla|shuijing\.win/);
});

test('Beijing midnight resets today only, including a read before the next visit',async t=>{
  const {request,read}=fixture();
  let now=Date.parse('2026-12-24T15:59:59.999Z');
  t.mock.method(Date,'now',()=>now);
  await request();
  await request('tools/');
  assert.deepEqual(await read(),{total:2,today:2,page:1});
  now++;
  assert.deepEqual(await read(),{total:2,today:0,page:1});
  assert.deepEqual(await (await request()).json(),{total:3,today:1,page:2});
  assert.deepEqual(await read('pixel/'),{total:3,today:1,page:0});
});

test('parallel visits add up and a failed page update never leaves a site increment',async()=>{
  const {request,read,db}=fixture();
  await Promise.all(Array.from({length:24},(_,i)=>request(i%2?'tools/':'home')));
  assert.deepEqual(await read(),{total:24,today:24,page:12});
  db.exec("CREATE TRIGGER fail BEFORE UPDATE ON journal_views WHEN NEW.page='home' BEGIN SELECT RAISE(ABORT, 'private failure'); END");
  const failure=await request();
  assert.equal(failure.status,503);
  assert.doesNotMatch(await failure.text(),/private failure/);
  assert.deepEqual(await read(),{total:24,today:24,page:12});
});

test('only allowed origins and published keys, no extra query fields or payload',async()=>{
  const {request,read,limits}=fixture();
  for(const page of ['','notes/random/','tools/unknown/','/','HOME','home?x','old/../','404.html']){
    assert.equal(isTrackedPage(page),false);
    assert.equal((await request(page)).status,400);
  }
  for(const suffix of ['&views=home','&board=1','&owner=status','&topic=notes/site','&clear=1'])
    assert.equal((await request('home',{suffix})).status,400);
  for(const options of [{body:'{}'},{headers:{'Content-Length':'100'}},{headers:{Authorization:'Bearer invalid'}}])
    assert.equal((await request('home',options)).status,400);
  for(const options of [{origin:null},{origin:'https://bad.example'},{origin:null,method:'GET',base:backup}])
    assert.equal((await request('home',options)).status,403);
  assert.equal((await request('home',{method:'DELETE'})).status,405);
  assert.deepEqual(limits,[]);
  assert.deepEqual(await read(),zero);
});

test('a new post in the deployment manifest gets an independent counter',async()=>{
  const {env,request,read}=fixture();
  env.NOTE_PAGE_KEYS='notes/reopening/,notes/another-article/';
  assert.equal((await request('notes/another-article/')).status,200);
  assert.equal((await request('notes/another/')).status,400);
  assert.deepEqual(await read('notes/another-article/'),{total:1,today:1,page:1});
});

test('robots and preloads only read, independent rate limiter never spends the comment budget',async()=>{
  const {request,read,limits,env}=fixture();
  for(const headers of [{'User-Agent':'Googlebot/2.1'},{'User-Agent':'HeadlessChrome'},
    {'Sec-Purpose':'prefetch;prerender'},{Purpose:'preview'},{'X-Moz':'prefetch'}]){
    assert.deepEqual(await (await request('home',{headers})).json(),zero);
  }
  assert.deepEqual(limits,[]);
  await request();
  assert.deepEqual(limits,['visit:192.0.2.3']);
  env.VISIT_LIMIT={limit:async()=>({success:false})};
  const limited=await request();
  assert.equal(limited.status,429);
  assert.equal(limited.headers.get('Retry-After'),'60');
  assert.deepEqual(await read(),{total:1,today:1,page:1});
});

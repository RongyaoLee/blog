// Run with node --test comments/board.test.mjs. No public drawings or network.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.mjs';

const origin='https://shuijing.win',url=origin+'/api/comments?board=1';
const backup='https://shuijing-comments-edge.pages.dev/comments?board=1';
const id='0123456789abcdef0123456789abcdef';
const end=1024*768-1;
function board(){
  const db=new DatabaseSync(':memory:');
  const DB={
    prepare(sql){
      function bind(...args){
        return {bind,run:()=>db.prepare(sql).run(...args),
          all:()=>({results:db.prepare(sql).all(...args)})};
      }
      return bind();
    },
    async batch(queries){
      db.exec('BEGIN');
      try{
        const result=queries.map(q=>q.all());
        db.exec('COMMIT');
        return result;
      }catch(err){db.exec('ROLLBACK');throw err}
    }
  };
  const limits=[];
  const env={DB,SITE_ORIGIN:origin,
    BOARD_LIMIT:{limit:async({key})=>{limits.push(key);return {success:true}}},
    POST_LIMIT:{limit:async()=>{throw Error('must not share comment limit')}}};
  function request(data,opts={}){
    const body=typeof data==='string'?data:JSON.stringify(data);
    const headers=new Headers({'CF-Connecting-IP':'192.0.2.3'});
    if(body!==undefined)headers.set('Content-Type','application/json; charset=utf-8');
    if(opts.origin!==null)headers.set('Origin',opts.origin||origin);
    for(const [name,value] of Object.entries(opts.headers||{}))headers.set(name,value);
    const method=opts.method||(body===undefined?'GET':'POST');
    return worker.fetch(new Request(opts.url||url,{body,method,headers}),env);
  }
  async function read(since){
    const r=await request(undefined,{origin:null,url:since===undefined?url:url+'&since='+since});
    assert.equal(r.status,200);
    assert.equal(r.headers.get('Cache-Control'),'no-store');
    return r.json();
  }
  return {read,request,db,env,limits};
}

test('D1 persists corner colors and erases across page reloads and fallback origins',async()=>{
  const {request,read,db,env}=board();
  assert.deepEqual(await read(),{pixels:[],cursor:0,more:false});
  const pixels=[[0,0],[1,0xffffff],[end,0x2d7ee4]];
  assert.deepEqual(await (await request({pixels})).json(),{ok:true});
  // Recreate the binding, as on a new Worker instance.
  env.DB={...env.DB};
  const first=await read();
  assert.deepEqual(first.pixels,pixels);
  assert.ok(first.cursor>0);
  assert.deepEqual(await read(first.cursor),{pixels:[],cursor:first.cursor,more:false});
  const saved=await request({pixels:[[1,null],[end,0x1d0872]]},{url:backup});
  assert.equal(saved.status,200);
  assert.equal(saved.headers.get('Access-Control-Allow-Origin'),origin);
  const next=await read(first.cursor);
  assert.deepEqual(next.pixels,[[0,0],[1,null],[end,0x1d0872]]);
  assert.ok(next.cursor>first.cursor);
  assert.equal(db.prepare('SELECT count(*) AS n FROM board_tiles').get().n,2);
  const fresh=await request(undefined,{url:backup});
  assert.deepEqual((await fresh.json()).pixels,next.pixels);
  assert.equal((await request({pixels:[[end,0x1d0872]]})).status,200);
  assert.deepEqual(await read(next.cursor),{pixels:[],cursor:next.cursor,more:false});
});

test('128 distinct cells in one batch with edits during paging, no omissions',async()=>{
  const {request,read}=board();
  const pixels=Array.from({length:128},(_,i)=>[16*i,i]);
  // 64 separate tiles per row, then another 64 in the next tile row.
  for(let i=64;i<128;i++)pixels[i][0]+=15*1024;
  assert.equal((await request({pixels})).status,200);
  let page=await read();
  assert.ok(page.more);
  const colors=new Map(page.pixels);
  assert.equal(colors.size,64);
  const old=[...colors.keys()][0],unseen=pixels.find(p=>!colors.has(p[0]))[0];
  assert.equal((await request({pixels:[[old,456],[unseen,null]]})).status,200);
  while(page.more){
    const {cursor}=page;
    page=await read(cursor);
    assert.ok(page.cursor>cursor);
    for(const [key,color] of page.pixels)colors.set(key,color);
  }
  assert.equal(colors.size,128);
  assert.equal(colors.get(old),456);
  assert.equal(colors.get(unseen),null);
  assert.deepEqual((await read(page.cursor)).pixels,[]);
});

test('Concurrent updates in one tile, last committed color wins, retries are idempotent',async()=>{
  const {request,read,db}=board();
  const left={pixels:[[0,10],[1,11]],id},right={pixels:[[2,20]],id:'a'.repeat(32)};
  const responses=await Promise.all([request(left),request(right)]);
  for(const r of responses)assert.deepEqual(await r.json(),{ok:true});
  assert.deepEqual((await read()).pixels,[[0,10],[1,11],[2,20]]);
  await request({pixels:[[0,30],[2,null]]});
  const current=await read();
  assert.deepEqual(current.pixels,[[0,30],[1,11],[2,null]]);
  for(const data of [left,right,{pixels:[...left.pixels].reverse(),id}]){
    assert.deepEqual(await (await request(data)).json(),{ok:true,duplicate:true});
  }
  assert.equal((await request({pixels:[[0,99],[1024*16,1]],id})).status,409);
  assert.deepEqual(await read(),current);
  const log=db.prepare('SELECT * FROM board_writes').all();
  assert.equal(log.length,2);
  assert.doesNotMatch(JSON.stringify(log),/192\.0\.2|shuijing|pixels/);
  db.exec('UPDATE board_writes SET expires=1');
  assert.deepEqual(await (await request(left)).json(),{ok:true});
  assert.equal(db.prepare('SELECT count(*) AS n FROM board_writes').get().n,1);
});

test('No topic mixing, untrusted writes, oversized batches or private operations',async()=>{
  const {request,read,limits}=board();
  const data={pixels:[[1,12]]};
  assert.equal((await request(data,{origin:null})).status,403);
  assert.equal((await request(data,{origin:'https://evil.example'})).status,403);
  assert.equal((await request(undefined,{origin:null,url:backup})).status,403);
  assert.equal((await request(data,{headers:{Authorization:'Bearer invalid'}})).status,400);
  assert.equal((await request(data,{headers:{'Content-Type':'text/plain'}})).status,415);
  assert.equal((await request(data,{headers:{'Content-Length':'8193'}})).status,413);
  assert.equal((await request(' '.repeat(8193))).status,413);
  assert.equal((await request(undefined,{method:'DELETE'})).status,405);
  assert.equal((await request(undefined,{method:'OPTIONS',url:backup})).status,204);
  for(const suffix of ['&board=1','&owner=status','&github=start','&moderate=delete','&topic=notes/site',
    '&since=0&since=1','&since=-1','&since=1.1','&since=1e2','&since=','&since=9007199254740992','&reset=1']){
    assert.equal((await request(undefined,{url:url+suffix})).status,400);
    assert.equal((await request(data,{url:url+suffix})).status,400);
  }
  for(const value of [null,{},2,'{',[],{...data,id:null},{...data,id:'short'},{...data,clear:true},
    {pixels:[[3,2],[3,1]]},{pixels:[]},{pixels:[null]},{pixels:[[1]]},{pixels:[[1,1,3]]},
    {pixels:Array.from({length:129},(_,i)=>[i,0])},
    ...[[-1,0],[end+1,0],[1,-1],[2,0x1000000],[2,1.5],[false,0],[0,false],['1',2],[1,'3']]
      .map(p=>({pixels:[[0,1],p]}))]){
    assert.equal((await request(value)).status,400);
  }
  assert.deepEqual(await read(),{pixels:[],cursor:0,more:false});
  assert.deepEqual(limits,[]);
});

test('Dedicated throttle and transactional rollback on an unavailable DB',async()=>{
  const {read,request,db,env,limits}=board();
  const data={pixels:[[16,0x444444]],id};
  await read();
  db.exec("CREATE TRIGGER fail BEFORE INSERT ON board_writes BEGIN SELECT RAISE(ABORT, 'private failure'); END");
  const failed=await request(data);
  assert.equal(failed.status,503);
  assert.doesNotMatch(await failed.text(),/private failure/);
  assert.deepEqual((await read()).pixels,[]);
  assert.deepEqual(limits,['board:192.0.2.3']);
  env.BOARD_LIMIT={limit:async()=>({success:false})};
  const limited=await request(data);
  assert.equal(limited.status,429);
  assert.equal(limited.headers.get('Retry-After'),'60');
  assert.equal((await limited.json()).retryAfter,60);
  assert.deepEqual((await read()).pixels,[]);
});

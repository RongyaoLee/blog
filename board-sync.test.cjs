// Tests use a fake clock, a tab-scoped draft store and a scripted HTTP peer.
// No browser, real network, or writes to the shared board are involved.
const fs=require('node:fs'),vm=require('node:vm');
const assert=require('node:assert/strict'),test=require('node:test');
const source=fs.readFileSync(__dirname+'/board-sync.js','utf8');
const turn=()=>new Promise(resolve=>setImmediate(resolve));
const url='/api/comments?board=1',backup='https://shuijing-comments-edge.pages.dev/comments?board=1';
const page=(pixels=[],cursor=0,more=false)=>({pixels,cursor,more});
function fixture({storage=new Map(),online=true,hidden=false,start=1_000_000}={}){
  const window=new EventTarget(),document=new EventTarget(),navigator={onLine:online};
  document.hidden=hidden;
  const calls=[],changes=[],states=[],clock=new Map();
  let now=start,id=0;
  const sessionStorage={getItem:key=>storage.get(key)??null,
    setItem:(key,data)=>storage.set(key,data),removeItem:key=>storage.delete(key)};
  const later=(fn,delay)=>{clock.set(++id,{fn,at:now+delay});return id};
  const fetch=(path,options)=>new Promise((resolve,reject)=>{
    options.signal.addEventListener('abort',()=>reject(new Error('aborted')));
    calls.push({path,options,body:options.body?JSON.parse(options.body):null, reject,
      reply(data,status=200){resolve({ok:status===200,status,json:async()=>data,
        headers:{get:k=>k==='Retry-After'?'60':null}})}});
  });
  vm.runInNewContext(source,{window,document,navigator,sessionStorage,crypto,fetch,
    AbortController,Date:{now:()=>now},setTimeout:later,clearTimeout:k=>clock.delete(k)});
  const board=window.connectPixelBoard({
    change:(i,c)=>changes.push([i,c]),status:(s,n)=>states.push([s,n])
  });
  async function advance(ms){
    const until=now+ms;
    for(let count=0;count<100;count++){
      await turn();
      const next=[...clock].sort((a,b)=>a[1].at-b[1].at)[0];
      if(!next||next[1].at>until){now=until;return}
      now=next[1].at;clock.delete(next[0]);next[1].fn();
    }
    throw Error('unbounded timer');
  }
  return {calls,changes,states,board,storage,advance,last:()=>calls.at(-1),
    state:()=>states.at(-1),now:()=>now,clock,
    visible(value){document.hidden=!value;document.dispatchEvent(new Event('visibilitychange'))},
    online(value){navigator.onLine=value;window.dispatchEvent(new Event(value?'online':'offline'))}};
}
test('paged reads, genuine black and white, tombstones, hidden tabs and resume',async()=>{
  const f=fixture();await turn();
  assert.equal(f.last().path,url);
  f.last().reply(page([[0,0],[786431,0xffffff]],13,true));await turn();
  assert.equal(f.last().path,url+'&since=13');
  f.last().reply(page([[11,1],[0,0]],14));await turn();
  assert.deepEqual(f.changes,[[0,0],[786431,0xffffff],[11,1]]);
  assert.deepEqual(f.state(),['synced',0]);
  await f.advance(20000);assert.equal(f.last().path,url+'&since=14');
  f.last().reply(page([[0,null]],15));await turn();
  assert.equal(f.board.get(0),null);
  f.visible(false);await f.advance(200000);assert.equal(f.calls.length,3);
  f.visible(true);assert.equal(f.last().path,url+'&since=15');
  f.board.stop();await turn();assert.equal(f.clock.size,0);
});
test('local changes stay instant through delayed GET and POST, deduplicate, then erase',async()=>{
  const f=fixture();await turn();
  for(const [i,c] of [[-1,1],[786432,0],[0,0x1000000],[0,-1],[1.5,0],[0,'#fff']]){
    assert.equal(f.board.paint(i,c),false);
  }
  f.board.paint(2,1);f.board.paint(2,2);assert.equal(f.board.get(2),2);
  f.last().reply(page([[2,3]],1));await f.advance(0);
  assert.deepEqual(f.last().body.pixels,[[2,2]]);
  assert.match(f.last().body.id,/^[0-9a-f]{32}$/);
  const first=f.last();
  f.board.paint(2,null);assert.equal(f.board.get(2),null);
  first.reply({ok:true});await f.advance(1549);
  assert.equal(f.calls.length,2);assert.equal(f.board.get(2),null);
  await f.advance(1);assert.deepEqual(f.last().body.pixels,[[2,null]]);
  assert.notEqual(f.last().body.id,first.body.id);
  f.last().reply({ok:true});await turn();
  assert.deepEqual(f.state(),['synced',0]);assert.equal(f.storage.size,0);
  assert.deepEqual(f.changes,[[2,1],[2,2],[2,null]]);
});
test('first pixel saves promptly, sustained strokes are bounded and respect rate limits',async()=>{
  const f=fixture();await turn();f.last().reply(page());await turn();
  for(let i=0;i<257;i++)f.board.paint(i,i);
  await f.advance(399);assert.equal(f.calls.length,1);
  await f.advance(1);assert.equal(f.last().body.pixels.length,128);
  assert.equal(f.last().options.credentials,'omit');
  assert.equal(f.last().options.redirect,'error');
  assert.equal(f.last().options.mode,'same-origin');
  const body=f.last().body;
  f.last().reply({},429);await f.advance(59999);
  assert.deepEqual(f.state(),['limited',257]);assert.equal(f.calls.length,2);
  await f.advance(1);assert.equal(f.last().options.method,'GET');
  f.last().reply(page());await turn();assert.deepEqual(f.last().body,body);
  for(const count of [128,1]){
    f.last().reply({ok:true});await f.advance(1550);
    assert.equal(f.last().body.pixels.length,count);
  }
  f.last().reply({ok:true});await turn();assert.deepEqual(f.state(),['synced',0]);
});
test('ambiguous POST must reconcile before replay and respect newer remote edits',async()=>{
  const f=fixture();await turn();f.last().reply(page([[5,10]],6));await turn();
  f.board.paint(5,11);await f.advance(400);
  const sent=f.last().body;
  f.last().reject(new Error('lost response'));await f.advance(1500);
  assert.equal(f.last().path,url+'&since=6');assert.equal(f.last().body,null);
  f.last().reject(new Error('route blocked'));await turn();
  assert.equal(f.last().path,backup+'&since=6');assert.equal(f.last().body,null);
  f.last().reply(page([[5,12],[6,7]],11));await f.advance(50);
  assert.equal(f.last().path,backup);assert.equal(f.last().options.mode,'cors');
  assert.deepEqual(f.last().body,sent);
  f.last().reply({ok:true,duplicate:true});await turn();
  assert.equal(f.last().path,backup+'&since=11');
  f.last().reply(page([],11));await turn();
  assert.equal(f.board.get(5),12);assert.equal(f.board.get(6),7);
  assert.deepEqual(f.state(),['synced',0]);
});
test('reload preserves in-flight id and next stroke, offline drafting works',async()=>{
  const f=fixture();await turn();f.last().reply(page());await turn();
  f.board.paint(42,8);await f.advance(400);
  const sent=f.last().body;
  f.board.paint(42,9);f.board.stop();await turn();
  const g=fixture({storage:f.storage,start:f.now(),online:false});await turn();
  assert.equal(g.board.get(42),9);assert.deepEqual(g.state(),['offline',1]);
  g.board.paint(71,0xffffff);await g.advance(9000);assert.equal(g.calls.length,0);
  g.online(true);g.last().reply(page([[42,8]],1));await turn();
  assert.deepEqual(g.last().body,sent);
  g.last().reply({ok:true,duplicate:true});await turn();
  g.last().reply(page([],1));await g.advance(1550);
  assert.deepEqual(g.last().body.pixels,[[42,9],[71,0xffffff]]);
  g.last().reply({ok:true});await turn();assert.equal(g.board.get(42),9);
  assert.equal(g.storage.size,0);
});
test('reject corrupt pages, bound retries and stop when a tab is closed',async()=>{
  const f=fixture();await turn();
  for(const wait of [1500,4000,10000,25000,60000]){
    f.last().reply(page([[1,'unchecked']],1));await turn();
    f.last().reply(page([],0,true));await f.advance(wait);
  }
  assert.equal(f.calls.length,10);assert.deepEqual(f.state(),['error',0]);
  assert.equal(f.changes.length,0);
  f.board.retry();f.last().reply(page());await turn();
  assert.deepEqual(f.state(),['synced',0]);
  f.board.paint(17,7);f.board.flush();assert.equal(f.last().options.method,'POST');
  f.board.stop();await f.advance(100000);
  assert.equal(f.calls.length,12);assert.ok(f.storage.size);
});
test('healthy reads cannot cause infinite automatic retries of a broken POST',async()=>{
  const f=fixture();await turn();f.last().reply(page());await turn();
  f.board.paint(42,8);await f.advance(400);
  const sent=f.last().body;
  for(const wait of [1500,4000,10000,25000]){
    assert.deepEqual(f.last().body,sent);
    f.last().reject(new Error('write failed'));await f.advance(wait);
    assert.equal(f.last().options.method,'GET');
    f.last().reply(page());await f.advance(50);
  }
  f.last().reject(new Error('still down'));await f.advance(120000);
  assert.equal(f.calls.filter(c=>c.body).length,5);
  assert.deepEqual(f.state(),['error',1]);
  assert.ok(f.storage.size);
});

// Exercise the asynchronous script without a browser, live network, or real visits.
const fs=require('node:fs'),vm=require('node:vm');
const test=require('node:test'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/views.js','utf8');
const turn=()=>new Promise(resolve=>setImmediate(resolve));
const counts={total:12456,today:1030,page:0};
function visit({key='tools/quicktype/',origin='https://shuijing.win',ua='Safari/605.1.15',
                visible=true,prerender=false,storage=new Map(),now=100000,readyState='complete',
                ok=true,data=counts,timeout=false,noUI=false}={}){
  const document=new EventTarget(),calls=[],timers=new Set();
  const output={'[data-views]':[{hidden:true},{hidden:true}]};
  output['[data-reading]']=['first','zero','missing','negative','invalid'].map(slug=>({
    hidden:true,dataset:{reading:'notes/'+slug+'/'}
  }));
  for(const k of Object.keys(counts))output['[data-count="'+k+'"]']=[{},{}];
  Object.assign(document,{
    readyState,currentScript:{dataset:{view:key}},visibilityState:visible?'visible':'hidden',
    prerendering:prerender,querySelectorAll:selector=>noUI?[]:output[selector]
  });
  const sessionStorage={
    getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)
  };
  const fetch=async(path,opts)=>{
    calls.push({path,opts});
    if(timeout)return new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(Error('timeout'))));
    return {ok,json:async()=>data};
  };
  vm.runInNewContext(source,{document,location:{origin},navigator:{userAgent:ua},
    fetch,sessionStorage,AbortController,Date:{now:()=>now},
    setTimeout:fn=>{timers.add(fn);return fn},clearTimeout:fn=>timers.delete(fn)});
  document.currentScript=null;
  return {calls,timers,output,document,
    visible(value){document.visibilityState=value?'visible':'hidden';document.dispatchEvent(new Event('visibilitychange'))},
    activate(){document.prerendering=false;document.dispatchEvent(new Event('prerenderingchange'))}};
}
test('one same-origin request without cookies or body, then formatted totals and real zeros',async()=>{
  const {calls,output,timers}=visit();
  await turn();
  assert.equal(calls.length,1);
  const {path,opts}=calls[0];
  assert.equal(path,'/api/comments?views=tools%2Fquicktype%2F');
  assert.equal(opts.method,'POST');
  assert.equal(opts.credentials,'omit');
  assert.equal(opts.mode,'same-origin');
  assert.equal(opts.cache,'no-store');
  assert.equal(opts.body,undefined);
  assert.equal(timers.size,0);
  assert.ok(output['[data-views]'].every(node=>!node.hidden));
  for(const [key,value] of Object.entries({total:'12,456',today:'1,030',page:'0'})){
    assert.ok(output['[data-count="'+key+'"]'].every(node=>node.textContent===value));
  }
});
test('weiwo only uses its one existing POST or GET, showing real note totals and hiding unknown counts',async()=>{
  const storage=new Map(),key='weiwo/';
  const data={...counts,readings:{'notes/first/':1234,'notes/zero/':0,'notes/negative/':-1,'notes/invalid/':'7'}};
  for(const method of ['POST','GET']){
    const {calls,output}=visit({storage,key,data});
    await turn();
    assert.equal(calls.length,1);
    assert.equal(calls[0].path,'/api/comments?views=weiwo%2F');
    assert.equal(calls[0].opts.method,method);
    const [first,zero,...unknown]=output['[data-reading]'];
    assert.equal(first.textContent,'1,234 次阅读');
    assert.equal(zero.textContent,'0 次阅读');
    assert.equal(first.hidden||zero.hidden,false);
    assert.ok(unknown.every(x=>x.hidden&&x.textContent===undefined));
  }
  for(const args of [{key:'home',data},{key,data:counts},{key,data,ok:false}]){
    const {calls,output}=visit(args);
    await turn();
    assert.equal(calls.length,1);
    assert.ok(output['[data-reading]'].every(x=>x.hidden));
  }
});
test('a cached async script waits for the page before touching the counters',async()=>{
  const v=visit({readyState:'loading'});
  assert.equal(v.calls.length,0);
  v.document.dispatchEvent(new Event('DOMContentLoaded'));
  await turn();
  assert.equal(v.calls.length,1);
  assert.ok(v.output['[data-views]'].every(node=>!node.hidden));
});
test('30 second cooldown per page and tab does not slide on reload',async()=>{
  const storage=new Map();
  const check=(time,key,method)=>{
    const x=visit({storage,key,now:time});
    assert.equal(x.calls[0].opts.method,method);
    return x;
  };
  check(100000,'home','POST');
  check(100001,'notes/reopening/','POST');
  const read=check(129999,'home','GET');
  check(130000,'home','POST');
  check(130000,'notes/reopening/','GET');
  assert.equal(visit({key:'home',now:130000}).calls[0].opts.method,'POST');
  assert.deepEqual([...storage.values()],['130000','100001']);
  await turn();
  assert.ok(read.output['[data-views]'].every(node=>!node.hidden));
});
test('hidden and prerendered pages wait for activation, tab switches never add visits',()=>{
  const x=visit({visible:false,prerender:true});
  assert.equal(x.calls.length,0);
  x.visible(true);
  assert.equal(x.calls.length,0);
  x.activate();
  x.visible(false);x.visible(true);
  assert.equal(x.calls.length,1);
  const y=visit({visible:false});
  assert.equal(y.calls.length,0);
  y.visible(true);
  assert.equal(y.calls.length,1);
});
test('ignore preview hosts and bots, keep counting pages without counters or storage',()=>{
  for(const args of [{origin:'http://localhost'},{origin:'https://shuijing.win.example.com'},
    {ua:'Googlebot/2.1'},{ua:'Baiduspider'},{ua:'HeadlessChrome/122'},{key:''}]){
    assert.equal(visit(args).calls.length,0);
  }
  for(const key of ['old/','christmas/','pixel/']){
    assert.equal(visit({key,noUI:true,storage:null}).calls[0].opts.method,'POST');
  }
});
test('errors, invalid counters and timeouts remain hidden with no retry',async()=>{
  for(const args of [{ok:false},{data:null},{data:{...counts,today:-1}},
    {data:{...counts,total:1.5}},{data:{...counts,page:'123'}},{timeout:true}]){
    const x=visit(args);
    if(args.timeout)for(const expire of x.timers)expire();
    await turn();
    x.visible(false);x.visible(true);
    assert.equal(x.calls.length,1);
    assert.equal(x.timers.size,0);
    assert.ok(x.output['[data-views]'].every(node=>node.hidden));
  }
});

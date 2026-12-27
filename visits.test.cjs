// Test the actual map code and shipped assets offline with a minimal DOM.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=p=>fs.readFileSync(__dirname+'/'+p,'utf8');
const assets={world:'visits-world.json',china:'visits-china.json',points:'visit-points.json'};
const data=Object.fromEntries(Object.values(assets).map(p=>[p,JSON.parse(source(p))]));
for(const [view,count] of [['world',246],['china',34]]){
  const g=data[assets[view]];
  assert.equal(new Set(g.regions.map(p=>p.id)).size,count);
  assert.ok(g.regions.every(p=>p.d&&p.name&&p.x>=0&&p.x<=g.width&&p.y>=0&&p.y<=g.height));
}
class El extends EventTarget{
  constructor(tag='div'){super();Object.assign(this,{tag,attrs:{},children:[],style:{},classList:{toggle(){},add(){},remove(){}},textContent:''})}
  append(...els){for(const e of els){e.parent=this;this.children.push(e)}}
  replaceChildren(...els){this.children=[];this.append(...els)}
  remove(){this.parent.children=this.parent.children.filter(x=>x!==this)}
  setAttribute(k,v){this.attrs[k]=String(v)}
  getAttribute(k){return this.attrs[k]}
  querySelectorAll(k){return this.children.flatMap(x=>[...((x.tag===k||'.'+x.attrs.class===k)?[x]:[]),...x.querySelectorAll(k)])}
  querySelector(k){return this.querySelectorAll(k)[0]}
  scrollIntoView(){}
}
const ids=Object.fromEntries([...source('visits.html').matchAll(/id="([^"]+)"/g)].map(x=>[x[1],new El()]));
ids.atlas.dataset=assets;
ids.popular.dataset={titles:JSON.stringify({'home':['首页',false],'notes/physics/':['物理',true],'old/':['旧博客',false]})};
const recent={today:1,daily:[null,null,null,0,3,8,1].map((count,i)=>({date:'2026-12-'+(21+i),count})),
  pages:[{page:'home',count:9,today:0},{page:'notes/physics/',count:3,today:1},{page:'../unknown',count:999,today:999}]};
const error=new El();error.attrs.class='atlas-error';error.append(new El('span'));ids.atlas.append(error);
const document={getElementById:k=>ids[k],querySelector:()=>null,createElement:t=>new El(t),createElementNS:(ns,t)=>new El(t)};
const window={},regions=[['CN','SD','Jinan',4],['CN','SD','Weifang',2],['TW','','Taipei',1],['US','NY','New York',3],['','','',2]].map(([country,region,city,count])=>({country,region,city,count}));
const api='/api/comments?views=map',requests=[];
const fetch=async url=>{
  requests.push(url);
  return {ok:true,json:async()=>url===api?{total:12,located:10,regions,...recent}:data[url]};
};
const ctx={window,document,fetch,setTimeout,clearTimeout,AbortController};
const tick=()=>new Promise(r=>setImmediate(r));
// Control the order of network completions and the separate footer counter.
function slowMap(initial=''){
  const pending={},calls=[],counter=new El();
  counter.textContent=initial;
  const fetch=url=>new Promise(resolve=>{
    calls.push(url);
    assert.ok(!pending[url],'concurrent duplicate: '+url);
    pending[url]=resolve;
  });
  async function finish(url,value=data[url]){
    assert.ok(pending[url],'no request for '+url);
    pending[url]({ok:value!==null,json:async()=>value});
    delete pending[url];
    await tick();
  }
  let notify;
  class MutationObserver{
    constructor(cb){notify=cb}
    observe(el){assert.equal(el,counter)}
    disconnect(){notify=null}
  }
  ids.period.value='live';
  vm.runInNewContext(source('visits.js'),{...ctx,document:{...document,querySelector:()=>counter},fetch,MutationObserver});
  return {finish,calls,visit(n){counter.textContent=String(n);notify()}};
}
async function delays(){
 const stats=n=>({total:n,regions:[{country:'CN',region:'SD',city:'Jinan',count:n}],...recent});
 const {calls,finish,visit}=slowMap();
 visit(10);
 ids['china-mode'].onclick();ids['world-mode'].onclick();ids['china-mode'].onclick();
 assert.deepEqual(calls,[api,assets.world,assets.china]);
 await finish(api,stats(10));
 await finish(assets.china);
 await finish(assets.world);
 assert.equal(ids.land.querySelectorAll('path').length,34);
 assert.equal(ids['scope-total'].textContent,'10');
 assert.deepEqual(calls,[api,assets.world,assets.china]);
 ids.period.value='past';await ids.period.onchange();
 ids.land.querySelector('path').dispatchEvent(new Event('click'));
 assert.ok(!calls.includes(assets.points));
 ids.period.value='live';await ids.period.onchange();
 ids.cities.onclick();ids.up.onclick();ids.cities.onclick();
 assert.equal(ids.ranks.children.length,1,'city ranking available before coordinates');
 assert.equal(calls.filter(url=>url===assets.points).length,1);
 await finish(assets.points,null);
 assert.equal(error.hidden,false);
 ids.retry.onclick();
 await finish(assets.points);
 assert.equal(error.hidden,true);
 assert.equal(ids.land.querySelectorAll('circle').length,1);
 assert.equal(calls.filter(url=>url===api).length,1);
 // A later count triggers only a stats refresh. Preserve the active map and
 // avoid replacing the historical snapshot if the user has switched periods.
 const later=slowMap();
 await later.finish(api,stats(9));
 later.visit(10);
 assert.deepEqual(later.calls,[api,assets.world,api]);
 await later.finish(assets.world);
 ids.period.value='past';await ids.period.onchange();
 await later.finish(api,stats(10));
 assert.equal(ids['scope-total'].textContent,'925');
 ids.period.value='live';await ids.period.onchange();
 assert.equal(ids['scope-total'].textContent,'10');
 assert.deepEqual(later.calls,[api,assets.world,api]);
 // Rejected requests may be retried, successful resources are reused.
 const retry=slowMap('10');
 await retry.finish(assets.world,null);
 await retry.finish(api,{total:10,regions:[]});
 assert.equal(error.hidden,false);
 ids.retry.onclick();
 await retry.finish(assets.world);
 await retry.finish(api,stats(9));
 await retry.finish(api,stats(10));
 assert.equal(error.hidden,true);
 assert.equal(ids['scope-total'].textContent,'10');
 assert.deepEqual(retry.calls,[api,assets.world,api,assets.world,api]);
}
(async()=>{
 vm.runInNewContext(source('visit-cities.js'),ctx);
 assert.equal(window.sjCityName('CN','SD','Jinan'),'济南');
 for(const [code,area,name] of [['HK','','Kowloon Bay'],['CN','HK','Kowloon Bay']]){
   const label=window.sjCityName(code,area,name);
   assert.equal(label,'九龙湾');
   assert.ok(data[assets.points].china[label]&&data[assets.points].world['CN:'+label]);
 }
 for(const [code,name] of [['CA','Beauharnois'],['FR','Strasbourg'],['GB','Ipswich'],
    ...['Moncks Corner','Council Bluffs','Calumet City','Manassas'].map(n=>['US',n])]){
   const label=window.sjCityName(code,'',name);
   assert.ok(data[assets.points].world[code+':'+label],name);
 }
 for(const [code,area,name] of [['DE','SN','Falkenstein'],['PT','15','Charneca']]){
   const label=window.sjCityName(code,area,name);
   assert.ok(data[assets.points].world[code+':'+area+':'+label]);
   assert.ok(!data[assets.points].world[code+':'+label]);
 }
 vm.runInNewContext(source('visits.js'),ctx);
 await tick();
 assert.ok(error.hidden);
 assert.equal(ids.trend.hidden,false);
 assert.deepEqual(ids['visit-days'].children.map(x=>x.children[0].textContent),['—','—','—','0','3','8','1']);
 const popular=()=>ids['top-pages'].children.map(li=>[li.children[0].attrs.href,li.children[0].children[2].textContent]);
 assert.deepEqual(popular(),[['../','9 次'],['../notes/physics/','3 次']]);
 ids['page-group'].value='club';ids['page-group'].onchange();
 assert.deepEqual(popular(),[['../notes/physics/','3 次']]);
 ids['page-range'].value='today';ids['page-range'].onchange();
 assert.deepEqual(popular(),[['../notes/physics/','1 次']]);
 assert.equal(ids['scope-total'].textContent,'12');
 assert.equal(ids.land.querySelectorAll('path').length,246);
 await ids['china-mode'].onclick();await tick();
 assert.equal(ids['scope-total'].textContent,'7');
 assert.equal(ids.land.querySelectorAll('path').length,34);
 assert.ok(!requests.includes(assets.points));
 const sd=ids.land.querySelectorAll('path').find(p=>p.attrs['aria-label']==='山东 · 6 次');
 assert.ok(sd);sd.dispatchEvent(new Event('click'));
 assert.equal(ids['rank-title'].textContent,'山东');
 assert.equal(ids.ranks.children.length,2);
 await tick();
 assert.ok(ids.land.querySelectorAll('circle').length>=2);
 ids.ranks.children[0].children[0].onclick();
 assert.equal(ids.tip.textContent,'济南 · 4 次');
 ids.up.onclick();ids.period.value='past';await ids.period.onchange();
 assert.equal(ids['scope-total'].textContent,'455');
 assert.ok(ids.trend.hidden&&ids.popular.hidden&&ids['visit-shortcuts'].hidden);
 ids['world-mode'].onclick();await tick();
 assert.equal(ids['scope-total'].textContent,'925');
 assert.equal(ids.ranks.children.length,10);
 ids.more.onclick();assert.ok(ids.ranks.children.length>10);
 assert.ok(ids.cities.hidden);
 ids.period.value='live';await ids.period.onchange();assert.equal(ids['scope-total'].textContent,'12');
 // Two different states share a city name. Unidentified cities, conversely,
 // belong to a single country row in world mode and separate province rows in China.
 const rows=items=>items.map(([country,region,city,count])=>({country,region,city,count}));
 regions.splice(0,regions.length,...rows([['US','IL','Springfield',2],['US','MA','Springfield',5],['CN','SD','',2],['CN','GD','',3]]));
 ids.land.clientWidth=310;
 await ids.period.onchange();
 assert.match(ids.coverage.textContent,/覆盖 2 个国家和地区 · 2 个城市/);
 assert.ok(parseFloat(ids.land.querySelector('text').style.fontSize)*310/1200>=11);
 ids.cities.onclick();
 const ranked=()=>ids.ranks.children.map(item=>{
   const cols=item.children[0].children;
   return [cols[1].textContent,cols[3].textContent];
 });
 assert.deepEqual(ranked().sort(),[['Springfield（IL）','2'],['Springfield（MA）','5'],['城市未识别','5']]);
 assert.match(ids['rank-info'].textContent,/来自 2 个城市/);
 await ids['china-mode'].onclick();await tick();
 ids.cities.onclick();
 assert.equal(ranked().length,2);
 regions.splice(0,regions.length,...rows([['CN','SD','Jinan',4],['CN','SD','Weifang',2],['CN','BJ','Chaoyang',3],['CN','LN','Chaoyang',3]]));
 await ids['world-mode'].onclick();await tick();
 ids.cities.onclick();
 assert.match(ids.coverage.textContent,/4 个城市/);
 assert.ok(ranked().some(([name])=>name==='朝阳（北京）'));
 assert.ok(ranked().some(([name])=>name==='朝阳（辽宁）'));
 const dots=()=>ids.land.querySelectorAll('circle');
 assert.equal(dots().length,1);
 assert.ok(+dots()[0].attrs.r*310/1200>=4.5);
 ids.ranks.children.find(li=>li.children[0].children[1].textContent==='潍坊').children[0].onclick();
 assert.ok(dots().some(p=>p.attrs['aria-label']==='潍坊 · 2 次'));
 ids.in.onclick();ids.in.onclick();ids.in.onclick();
 assert.equal(dots().length,2);
 assert.equal(requests.filter(url=>url===assets.points).length,1);
 await delays();
 console.log('PASS visit requests: pending deduplication, lazy coordinates, retry, stale counter, period switching');
 console.log('PASS visit maps: world, China, regions, cities, markers, unknowns, history, pagination');
})().catch(e=>{console.error(e);process.exitCode=1});

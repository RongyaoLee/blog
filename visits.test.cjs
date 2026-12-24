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
const error=new El();error.attrs.class='atlas-error';error.append(new El('span'));ids.atlas.append(error);
const document={getElementById:k=>ids[k],querySelector:()=>null,createElement:t=>new El(t),createElementNS:(ns,t)=>new El(t)};
const window={},regions=[['CN','SD','Jinan',4],['CN','SD','Weifang',2],['TW','','Taipei',1],['US','NY','New York',3],['','','',2]].map(([country,region,city,count])=>({country,region,city,count}));
const fetch=async url=>({ok:true,json:async()=>url==='/api/comments?views=map'?{total:12,located:10,regions}:data[url]});
const ctx={window,document,fetch,setTimeout,clearTimeout,AbortController};
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 vm.runInNewContext(source('visit-cities.js'),ctx);
 assert.equal(window.sjCityName('CN','SD','Jinan'),'济南');
 vm.runInNewContext(source('visits.js'),ctx);
 await tick();
 assert.ok(error.hidden);
 assert.equal(ids['scope-total'].textContent,'12');
 assert.equal(ids.land.querySelectorAll('path').length,246);
 await ids['china-mode'].onclick();await tick();
 assert.equal(ids['scope-total'].textContent,'7');
 assert.equal(ids.land.querySelectorAll('path').length,34);
 const sd=ids.land.querySelectorAll('path').find(p=>p.attrs['aria-label']==='山东 · 6 次');
 assert.ok(sd);sd.dispatchEvent(new Event('click'));
 assert.equal(ids['rank-title'].textContent,'山东');
 assert.equal(ids.ranks.children.length,2);
 assert.ok(ids.land.querySelectorAll('circle').length>=2);
 ids.ranks.children[0].children[0].onclick();
 assert.equal(ids.tip.textContent,'济南 · 4 次');
 ids.up.onclick();ids.period.value='past';await ids.period.onchange();
 assert.equal(ids['scope-total'].textContent,'455');
 ids['world-mode'].onclick();await tick();
 assert.equal(ids['scope-total'].textContent,'925');
 assert.equal(ids.ranks.children.length,10);
 ids.more.onclick();assert.ok(ids.ranks.children.length>10);
 assert.ok(ids.cities.hidden);
 ids.period.value='live';await ids.period.onchange();assert.equal(ids['scope-total'].textContent,'12');
 console.log('PASS visit maps: world, China, regions, cities, markers, unknowns, history, pagination');
})().catch(e=>{console.error(e);process.exitCode=1});

// shuijing.win · only aggregate places and local, simplified map shapes.
(()=>{
'use strict';
const $=id=>document.getElementById(id),atlas=$('atlas'),land=$('land'),tip=$('tip');
const fmt=n=>n.toLocaleString('zh-CN'), colors=['#b6d5fb','#78aafa','#5286ed','#385fd6','#2c41a8'];
const historic={"CN":409,"US":318,"TW":33,"NL":20,"DE":18,"SG":17,"JP":16,"HK":13,"FR":8,"CH":8,"MY":8,"LT":7,"BE":6,"TH":6,"IE":6,"UA":5,"BR":5,"KR":4,"PL":3,"KZ":2,"CA":2,"TR":1,"SE":1,"RU":1,"BG":1,"GB":1,"FI":1,"IN":1,"AU":1,"DK":1,"IL":1,"SI":1};
const historyRows=Object.entries(historic).map(([country,count])=>({country,count,region:'',city:''}));
const sum=rows=>rows.reduce((s,r)=>s+r.count,0);
const chinaCodes=new Set(['CN','HK','MO','TW']);
const country=r=>chinaCodes.has(r.country)?'CN':r.country;
const province=r=>r.country==='CN'?r.region:r.country;
const city=r=>window.sjCityName?.(r.country,r.region,r.city)||r.city;
const titleOf=new Intl.DisplayNames(['zh-CN'],{type:'region',fallback:'code'});
const maps={},points={china:{},world:{}},cache={};
const historical={total:sum(historyRows),located:sum(historyRows),regions:historyRows};
let area='world',data=null,geo=null,active='',cityMode=false,visible=10,rev=0;
let order=[],designs=[],pathByKey=new Map(),sums=new Map(),list=[],highest=0;
const isPast=()=>$('period').value==='past';
const cn=()=>area==='china';
const geoKey=r=>cn()?province(r):country(r);
const localeName=(country,region)=>cn()?(region?maps.china.names.get(region)||region:'未细分省份'):
  (country?maps.world.names.get(country)||titleOf.of(country):'地区未知');
const describe=id=>localeName(id,id);
const regionId=id=>!cn()&&chinaCodes.has(id)?'CN':id;
const make=(tag,cls,txt)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(txt!==undefined)el.textContent=txt;
  return el;
};
const shape=(tag,attrs)=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  return el;
};
const svgLabel=(x,y,label,size)=>{
  const t=shape('text',{x,y,'text-anchor':'middle'});
  t.style.fontSize=size+'px';t.textContent=label;return t;
};
async function get(url){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
  try{
    const r=await fetch(url,{credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer',redirect:'error',
      cache:url.startsWith('/api/')?'no-store':'default',signal:abort.signal});
    if(!r.ok)throw Error('fetch failed');
    return await r.json();
  }finally{clearTimeout(timer)}
}
async function shapes(mode){
  if(!maps[mode]){
    const m=await get(atlas.dataset[mode]);
    m.names=new Map(m.regions.map(p=>[p.id,p.name]));
    maps[mode]=m;
  }
  return maps[mode];
}
function regroup(rows,byCity){
  const grouped=new Map();
  for(const r of rows){
    const id=geoKey(r),c=city(r),loc=describe(id);
    const name=byCity?(c||'城市未识别'):loc;
    const key=byCity?JSON.stringify([id,r.region,name]):id;
    let g=grouped.get(key);
    if(!g){
      g={id,name,count:0,sub:byCity?loc:'',point:null};
      grouped.set(key,g);
    }
    g.count+=r.count;
    if(r.city && byCity){
      const key=cn()?c:country(r)+':'+c;
      if(Object.hasOwn(points[area],key))g.point=points[area][key];
    }
  }
  return [...grouped.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'zh-CN'));
}
function locationCount(rows){
  return new Set(rows.filter(r=>r.city).map(r=>JSON.stringify([country(r),province(r),city(r)]))).size;
}
function intensity(n){
  return n?colors[Math.round(4*Math.log1p(n)/Math.log1p(highest))]:'var(--land)';
}
let zoom=1,cx=0,cy=0,drag=null,moved=false;
function project(){
  if(!geo)return;
  const w=geo.width/zoom,h=geo.height/zoom;
  cx=Math.max(w/2,Math.min(geo.width-w/2,cx));cy=Math.max(h/2,Math.min(geo.height-h/2,cy));
  land.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '));
  land.classList.toggle('zoomed',zoom>1);
  $('out').disabled=$('reset').disabled=zoom===1;
  $('in').disabled=zoom>=8;
}
function scale(z){zoom=Math.min(8,Math.max(1,z));project()}
$('in').onclick=()=>scale(zoom*1.6);$('out').onclick=()=>scale(zoom/1.6);
$('reset').onclick=()=>scale(1);
land.addEventListener('pointerdown',e=>{
  moved=false;if(zoom<=1||!e.isPrimary)return;
  drag={x:e.clientX,y:e.clientY,cx,cy,id:e.pointerId};
});
land.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||!geo)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)<5&&!moved)return;
  moved=true;land.setPointerCapture(e.pointerId);land.classList.add('dragging');
  const s=Math.max(geo.width/land.clientWidth,geo.height/land.clientHeight)/zoom;
  cx=drag.cx-dx*s;cy=drag.cy-dy*s;project();
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])land.addEventListener(ev,()=>{
  drag=null;land.classList.remove('dragging');
});
function tipText(t){
  tip.hidden=!t;
  if(t)tip.textContent=t;
}
const valueText=id=>describe(id)+' · '+fmt(sums.get(id)||0)+' 次';
function highlight(id,txt){
  for(const [k,ps] of pathByKey)for(const p of ps)p.classList.toggle('active',k===id);
  tipText(txt||(id?valueText(id):''));
}
function link(el,id,text,onClick){
  el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&!drag)highlight(id,text)});
  el.addEventListener('pointerleave',()=>{if(!drag)highlight(active)});
  el.addEventListener('click',e=>{if(!moved||e.detail===0)onClick()});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onClick()}});
  el.addEventListener('focus',()=>highlight(id,text));
  el.addEventListener('blur',()=>highlight(active));
}
function drawMap(){
  land.replaceChildren();pathByKey.clear();tipText('');
  land.setAttribute('aria-label',cn()?'中国各省区市访问分布':'世界各国家和地区访问分布');
  const base=shape('g',{}),labels=shape('g',{});land.append(base,labels);
  for(const p of geo.regions){
    const id=regionId(p.id),n=sums.get(id)||0;
    const el=shape('path',{d:p.d,fill:intensity(n),role:'button','aria-label':valueText(id)});
    const group=pathByKey.get(id)||[];
    if(n&&!group.length)el.setAttribute('tabindex','0');
    group.push(el);pathByKey.set(id,group);base.append(el);
    link(el,id,null,()=>select(id));
  }
  // Place a short label at the centroid of leading regions without collisions.
  const placed=[];
  for(const v of order.filter(x=>x.id).slice(0,5)){
    const p=geo.regions.find(p=>p.id===v.id);
    if((cityMode&&!isPast())||!p||p.x<43||p.y<26||p.x>geo.width-48||
        placed.some(q=>Math.abs(p.x-q.x)<120&&Math.abs(p.y-q.y)<50))continue;
    placed.push(p);
    const label=v.name.length<=5?v.name:fmt(v.count);
    labels.append(svgLabel(p.x,p.y+8,label,cn()?24:23));
  }
  project();highlight(active);
}
function markers(groups){
  land.querySelector('.points')?.remove();
  if(!cityMode||isPast())return;
  const g=shape('g',{class:'points'});land.append(g);
  for(const x of groups.filter(r=>r.point).slice(0,80).reverse()){
    const [px,py]=x.point,label=x.name+' · '+fmt(x.count)+' 次';
    const dot=shape('circle',{cx:px,cy:py,r:cn()?8:7,role:'button','aria-label':label});
    link(dot,x.id,label,()=>focusCity(x));
    g.append(dot);
  }
}
function focusCity(x){
  if(x.point){
    [cx,cy]=x.point;scale(Math.max(zoom,2.4));
    for(const n of land.querySelectorAll('circle'))n.classList.toggle('on',+n.getAttribute('cx')===x.point[0]&&+n.getAttribute('cy')===x.point[1]);
  }
  highlight(x.id,x.name+' · '+fmt(x.count)+' 次');
}
function select(id){
  active=id;cityMode=true;visible=10;drawMap();showList();
}
function showRows(){
  const ranks=$('ranks');ranks.replaceChildren();
  list.slice(0,visible).forEach((x,i)=>{
    const item=make('li'),canPick=cityMode?!!x.point:!!x.id;
    const row=make(canPick?'button':'div','place');
    const name=make('span','pname',x.name);
    if(x.sub&&!active)name.append(make('small','',x.sub));
    const bar=make('span','track'),width=make('i');
    width.style.width=100*x.count/list[0].count+'%';bar.append(width);
    row.append(make('em','',i+1),name,bar,make('b','',fmt(x.count)),make('span','chev',canPick?(cityMode?'⌖':'›'):''));
    if(canPick){
      row.setAttribute('aria-label',x.name+'，'+fmt(x.count)+' 次'+(cityMode?'，在地图上定位':'，查看分布'));
      row.onclick=()=>{
        if(cityMode)focusCity(x);else select(x.id);
        $('map-stage').scrollIntoView({block:'nearest'});
      };
      row.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(x.id,x.name+' · '+fmt(x.count)+' 次')};
      row.onpointerleave=()=>highlight(active);
    }
    item.append(row);ranks.append(item);
  });
  $('more').hidden=visible>=list.length;
}
function showList(){
  const scope=active?designs.filter(r=>geoKey(r)===active):designs;
  const n=sum(scope),name=active?describe(active):(cn()?'省份和地区':'国家和地区');
  const blank=!n;
  $('rank-title').textContent=active?name:(cityMode?'城市':name);
  $('up').hidden=!active&&!cityMode;
  $('drill').hidden=active!=='CN'||cn();
  $('cities').hidden=cityMode||isPast()||!locationCount(scope);
  list=cityMode?regroup(scope,true):order;
  if(isPast()&&cityMode)list=[];
  let msg=active?fmt(n)+' 次浏览':'按浏览次数排序';
  if(cityMode&&!isPast()&&!blank){
    const known=locationCount(scope);
    msg=known?(active?msg+' · ':'')+'来自 '+fmt(known)+' 个城市':'暂时没有可用的城市信息';
    if(list.some(x=>x.point))msg+='，点击定位图标可查看城市位置';
  }
  if(isPast())msg=active?msg+' · 历史记录没有城市信息':(cn()?'历史记录未细分内地省份':'历史记录仅按国家和地区汇总');
  if(blank)msg=isPast()&&cn()?'历史记录没有划分到这个省份。':'这里还没有记录到访问。';
  $('rank-info').textContent=msg;
  $('map-hint').textContent=active?valueText(active):(cityMode?'圆点表示城市中心位置':isPast()?'点选地区，查看次数':'点选地区，查看城市分布');
  markers(list);showRows();
}
function show(){
  geo=maps[area];data=isPast()?historical:cache.live;
  if(!geo||!data)return;
  designs=cn()?data.regions.filter(r=>country(r)==='CN'):data.regions;
  order=regroup(designs,false);highest=order[0]?.count||1;
  sums=new Map(order.map(g=>[g.id,g.count]));
  const locatedRows=order.filter(g=>g.id),missing=sums.get('')||0;
  $('scope-total').textContent=fmt(sum(designs));
  $('scope-unit').textContent=cn()?' 次来自中国':' 次浏览';
  let text='覆盖 '+locatedRows.length+(cn()?' 个省级地区':' 个国家和地区');
  if(!isPast())text+=' · '+locationCount(designs)+' 个城市';
  if(missing)text+=' · '+fmt(missing)+(cn()?' 次未细分省份':' 次暂无地区数据');
  $('coverage').textContent=text;
  $('period-note').textContent=isPast()?'2026 年 12 月 23 日 00:00 至 24 日 18:25（北京时间）。这份 Cloudflare 快照含 925 次浏览，可能包括自动访问，单独展示。':
    '本站从 2026 年 12 月 24 日开始计数。同一标签页 30 秒内刷新同一页只记一次。切换到「历史快照」可查看此前的地区统计。';
  drawMap();showList();
}
const error=atlas.querySelector('.atlas-error');
async function load(){
  const seq=++rev;
  $('coverage').textContent='正在加载访问数据…';
  $('scope-total').textContent='—';error.hidden=true;
  atlas.classList.toggle('china',cn());
  $('world-mode').setAttribute('aria-pressed',String(!cn()));
  $('china-mode').setAttribute('aria-pressed',String(cn()));
  active='';cityMode=false;visible=10;tipText('');zoom=1;geo=null;
  land.replaceChildren();$('ranks').replaceChildren();$('rank-info').textContent='';
  for(const id of ['up','drill','cities','more'])$(id).hidden=true;
  try{
    const raw=await Promise.all([shapes(area), isPast()?historical:(cache.live||get('/api/comments?views=map'))]);
    if(seq!==rev)return;
    const result=raw[1];
    if(!Array.isArray(result.regions)||sum(result.regions)!==result.total)throw Error('bad counters');
    if(!isPast())cache.live=result;
    show();
  }catch{
    if(seq!==rev)return;
    $('coverage').textContent='数据暂时不可用';error.hidden=false;
    error.querySelector('span').textContent='地图未能加载，请检查网络后重试。';
  }
}
$('world-mode').onclick=()=>{area='world';load()};
$('china-mode').onclick=$('drill').onclick=()=>{area='china';load()};
$('up').onclick=()=>{active='';cityMode=false;visible=10;scale(1);drawMap();showList()};
$('cities').onclick=()=>{cityMode=true;visible=10;drawMap();showList()};
$('more').onclick=()=>{visible+=20;showRows()};
$('period').onchange=load;
$('retry').onclick=()=>{delete cache.live;load()};
atlas.querySelectorAll('.scale i').forEach((e,i)=>e.style.backgroundColor=colors[i]);
get(atlas.dataset.points).then(p=>{Object.assign(points,p);if(data&&geo&&cityMode)showList()}).catch(()=>{});
// The page counter is independent. If it completes after the map, reconcile once.
const total=document.querySelector('[data-count="total"]');
if(total&&!total.textContent){
  const onVisit=new MutationObserver(()=>{
    onVisit.disconnect();
    const hits=Number(total.textContent.replace(/,/g,''));
    if(!isPast()&&hits>(cache.live?.total??-1)){
      delete cache.live;
      if(!geo)load();
      else get('/api/comments?views=map').then(fresh=>{
        if(Array.isArray(fresh.regions)&&sum(fresh.regions)===fresh.total){
          cache.live=fresh;if(!isPast()&&geo)show();
        }
      }).catch(()=>{});
    }
  });
  onVisit.observe(total,{childList:true});
}
load();
})();

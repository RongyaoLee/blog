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
const subdivision=r=>chinaCodes.has(r.country)?province(r):r.region;
const cityKey=(r,name)=>JSON.stringify([country(r),subdivision(r),name]);
// World mode does not load the provincial map just to label duplicate names.
const provinces=new Map('NM内蒙古 XZ西藏 GS甘肃 SC四川 XJ新疆 YN云南 QH青海 HL黑龙江 GD广东 GX广西 HE河北 SN陕西 GZ贵州 HN湖南 JL吉林 HB湖北 AH安徽 JX江西 HA河南 FJ福建 ZJ浙江 SD山东 LN辽宁 CQ重庆 JS江苏 SX山西 NX宁夏 BJ北京 TJ天津 HI海南 TW台湾 SH上海 HK香港 MO澳门'.split(' ').map(s=>[s.slice(0,2),s.slice(2)]));
const roman={NM:'neimenggu',XZ:'xizang',GS:'gansu',SC:'sichuan',XJ:'xinjiang',YN:'yunnan',QH:'qinghai',HL:'heilongjiang',
  GD:'guangdong',GX:'guangxi',HE:'hebei',SN:'shaanxi',GZ:'guizhou',HN:'hunan',JL:'jilin',HB:'hubei',
  AH:'anhui',JX:'jiangxi',HA:'henan',FJ:'fujian',ZJ:'zhejiang',SD:'shandong',LN:'liaoning',CQ:'chongqing',
  JS:'jiangsu',SX:'shanxi',NX:'ningxia',BJ:'beijing',TJ:'tianjin',HI:'hainan',TW:'taiwan',SH:'shanghai',HK:'hongkong',MO:'macau'};
const titleOf=new Intl.DisplayNames(['zh-CN'],{type:'region',fallback:'code'});
const query=$('place-query');
let index=null,browse=[],summary='',searching=false,pinned=null;
const showingCities=()=>cityMode||(searching&&list.some(x=>x.point));
const cityLabel=x=>x.name+' · '+fmt(x.count)+' 次';
const maps={},cache={},pending={};
let points=null,needPoints=false,expectedTotal=0;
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
// Share ongoing requests across tab changes. Never cache a rejected promise.
function once(key,request){
  return pending[key]??=request().finally(()=>{delete pending[key]});
}
function shapes(mode){
  return maps[mode]||once(mode,async()=>{
    const m=await get(atlas.dataset[mode]);
    m.names=new Map(m.regions.map(p=>[p.id,p.name]));
    maps[mode]=m;
    return m;
  });
}
function liveStats(refresh=false){
  if(!refresh&&cache.live)return Promise.resolve(cache.live);
  return once('live',async()=>{
    const result=await get('/api/comments?views=map');
    if(!Array.isArray(result.regions)||sum(result.regions)!==result.total)throw Error('bad counters');
    if(!cache.live||result.total>=cache.live.total)cache.live=result;
    return cache.live;
  });
}
function loadPoints(){
  return once('points',async()=>{
    try{
      const p=await get(atlas.dataset.points);
      if(!p?.china||!p.world)throw Error('bad city points');
      points=p;
    }catch{
      if(geo&&needPoints){
        error.hidden=false;
        error.querySelector('span').textContent='城市坐标加载失败，仍可查看城市排行。';
        if(searching)$('rank-info').textContent='找到 '+fmt(list.length)+' 条匹配记录 · 坐标加载失败，可在地图下方重试';
      }
      return;
    }
    if(geo&&needPoints)showList();
  });
}
function regroup(rows,byCity){
  const grouped=new Map(),names=new Map();
  for(const r of rows){
    const id=geoKey(r),c=city(r),loc=describe(id);
    const name=byCity?(c||'城市未识别'):loc;
    const key=byCity&&c?cityKey(r,c):id;
    let g=grouped.get(key);
    if(!g){
      g={id,name,count:0,sub:byCity?loc:'',point:null,byCity};
      if(byCity&&c){
        g.raw=r.city;g.local=c;
        g.province=country(r)==='CN'?provinces.get(province(r)):'';
        const label=country(r)+':'+c;
        const same=names.get(label)||[];
        same.push({g,region:subdivision(r),cn:country(r)==='CN'});
        names.set(label,same);
      }
      grouped.set(key,g);
    }
    g.count+=r.count;
    if(r.city && byCity && points){
      const key=cn()?c:country(r)+':'+c;
      const regional=country(r)+':'+subdivision(r)+':'+c;
      if(!cn()&&Object.hasOwn(points.world,regional))g.point=points.world[regional];
      else if(Object.hasOwn(points[area],key))g.point=points[area][key];
    }
  }
  for(const same of names.values())if(same.length>1){
    for(const item of same){
      const region=(item.cn&&provinces.get(item.region))||item.region||'地区未细分';
      item.g.name+='（'+region+'）';
      // A country + name centroid cannot identify which namesake was visited.
      item.g.point=null;
    }
  }
  return [...grouped.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'zh-CN'));
}
function locationCount(rows){
  return new Set(rows.filter(r=>r.city).map(r=>cityKey(r,city(r)))).size;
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
function scale(z){
  zoom=Math.min(8,Math.max(1,z));project();
  if(!geo)return;
  drawLabels();
  if(showingCities())markers(list);
}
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
function restoreHighlight(){
  if(pinned)highlight(pinned.id,cityLabel(pinned));
  else highlight(active);
}
function link(el,id,text,onClick){
  el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&!drag)highlight(id,text)});
  el.addEventListener('pointerleave',()=>{if(!drag)restoreHighlight()});
  el.addEventListener('click',e=>{if(!moved||e.detail===0)onClick()});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onClick()}});
  el.addEventListener('focus',()=>highlight(id,text));
  el.addEventListener('blur',restoreHighlight);
}
function drawMap(){
  land.replaceChildren();pathByKey.clear();tipText('');
  land.setAttribute('aria-label',cn()?'中国各省区市访问分布':'世界各国家和地区访问分布');
  const base=shape('g',{});land.append(base,shape('g',{class:'labels'}));
  for(const p of geo.regions){
    const id=regionId(p.id),n=sums.get(id)||0;
    const el=shape('path',{d:p.d,fill:intensity(n),role:'button','aria-label':valueText(id)});
    const group=pathByKey.get(id)||[];
    if(n&&!group.length)el.setAttribute('tabindex','0');
    group.push(el);pathByKey.set(id,group);base.append(el);
    link(el,id,null,()=>select(id));
  }
  project();highlight(active);
}
function drawLabels(){
  const labels=land.querySelector('.labels');
  labels.replaceChildren();
  if(showingCities()&&!isPast())return;
  // Place a short label at the centroid of leading regions without collisions.
  const placed=[],size=Math.max(cn()?24:23,Math.ceil(11*geo.width/(land.clientWidth||geo.width)))/zoom;
  for(const v of order.filter(x=>x.id).slice(0,5)){
    const p=geo.regions.find(p=>p.id===v.id);
    const label=v.name.length<=5?v.name:fmt(v.count);
    const half=size*(label.length+.55)/2;
    if(!p||p.x<half||p.y<size*.7||p.x>geo.width-half||p.y>geo.height-size*.7||
        placed.some(q=>Math.abs(p.x-q.x)<half+q.half&&Math.abs(p.y-q.y)<size*1.45))continue;
    placed.push({x:p.x,y:p.y,half});
    labels.append(svgLabel(p.x,p.y+size*.34,label,size));
  }
}
function markers(groups){
  land.querySelector('.points')?.remove();
  if(!showingCities()||isPast())return;
  const g=shape('g',{class:'points'});land.append(g);
  const unit=geo.width/(land.clientWidth||geo.width)/zoom;
  const radius=Math.max((cn()?8:7)/zoom,4.5*unit),placed=[];
  const candidates=pinned?[pinned,...groups]:groups;
  for(const x of candidates){
    if(!x.point)continue;
    const [px,py]=x.point,label=cityLabel(x);
    if(placed.some(([x,y])=>Math.hypot(x-px,y-py)<2*radius+2*unit))continue;
    placed.push(x.point);
    const dot=shape('circle',{cx:px,cy:py,r:radius,role:'button','aria-label':label});
    if(x===pinned)dot.setAttribute('class','on');
    link(dot,x.id,label,()=>focusCity(x));
    g.append(dot);
    if(placed.length===80)break;
  }
}
function focusCity(x){
  if(x.point){
    pinned=x;
    [cx,cy]=x.point;scale(Math.max(zoom,2.4));
    markCurrent();
  }
  highlight(x.id,cityLabel(x));
}
function select(id){
  resetSearch();active=id;cityMode=true;visible=10;drawMap();showList();
}
function markCurrent(){
  const rows=$('ranks').children;
  for(let i=0;i<rows.length;i++){
    const row=rows[i].children[0];
    if(list[i]?.point)row.setAttribute('aria-current',String(list[i]===pinned));
  }
}
function showRows(){
  const ranks=$('ranks');ranks.replaceChildren();
  ranks.classList.toggle('matches',searching);
  list.slice(0,visible).forEach((x,i)=>{
    const item=make('li'),canPick=x.byCity?!!x.point:!!x.id;
    const row=make(canPick?'button':'div','place');
    const name=make('span','pname',x.name);
    const detail=searching?x.detail+(x.byCity&&!canPick&&points?' · 暂无坐标':''):(!active&&x.sub);
    if(detail)name.append(make('small','',detail));
    if(searching)row.append(name);
    else{
      const bar=make('span','track'),width=make('i');
      width.style.width=100*x.count/list[0].count+'%';bar.append(width);
      row.append(make('em','',i+1),name,bar);
    }
    row.append(make('b','',fmt(x.count)+(searching?' 次':'')),make('span','chev',canPick?(x.byCity?'⌖':'›'):''));
    if(canPick){
      row.setAttribute('aria-label',x.name+'，'+(detail?detail+'，':'')+fmt(x.count)+' 次'+(x.byCity?'，在地图上定位':'，查看分布'));
      row.onclick=()=>{
        if(x.byCity)focusCity(x);
        else{
          if(x.toChina){area='china';load(x.toChina)}
          else{zoom=1;select(x.id)}
          $('rank-title').focus({preventScroll:true});
        }
        $('map-stage').scrollIntoView({block:'nearest'});
      };
      row.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(x.id,cityLabel(x))};
      row.onpointerleave=restoreHighlight;
      row.onfocus=()=>highlight(x.id,cityLabel(x));
      row.onblur=restoreHighlight;
    }
    item.append(row);ranks.append(item);
  });
  markCurrent();
  $('more').hidden=visible>=list.length;
}
// Build one local index on first input. A region and its cities overlap, so
// matches show individual counts without treating them as a single ranking.
const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\s.'’ʼ‧·_-]/gu,'');
function placeIndex(){
  const entries=[];
  function add(x,detail,...aliases){
    const entry={...x,detail,terms:[x.name,...aliases].filter(Boolean).map(fold)};
    entries.push(entry);
    return entry;
  }
  if(!cityMode){
    const english=new Intl.DisplayNames(['en'],{type:'region',fallback:'code'});
    for(const x of order)if(x.id){
      if(cn())add(x,'省级地区',x.id,roman[x.id]);
      else add(x,'国家和地区',x.id,english.of(x.id));
    }
  }
  if(!cn()&&(!cityMode||active==='CN')&&!isPast()){
    const counts=new Map();
    for(const r of designs)if(country(r)==='CN'&&provinces.has(province(r))){
      const id=province(r);
      counts.set(id,(counts.get(id)||0)+r.count);
    }
    for(const [id,count] of counts){
      add({id:'CN',name:provinces.get(id),count,toChina:id},'中国 · 省级地区','CN-'+id,roman[id]);
    }
  }
  if(!isPast())for(const x of cityMode?browse:regroup(designs,true)){
    if(!x.raw)continue;
    const region=x.province||x.sub;
    const entry=add(x,'城市 · '+region,x.raw,x.local);
    entry.full=fold(region+x.local);
  }
  return entries;
}
function resetSearch(){
  query.value='';searching=false;pinned=null;index=null;
}
function showMatches(){
  const term=fold(query.value).replace(/^(.{2,})[省市]$/u,'$1').replace(/^(.{2,3})省(?=..)/u,'$1');
  searching=!!query.value.trim();
  $('place-clear').hidden=!query.value;
  list=browse;
  let msg=summary;
  if(searching){
    index??=placeIndex();
    const exact=[],partial=[];
    if(term)for(const item of index){
      if(item.terms.includes(term)||item.full===term)exact.push(item);
      else if(item.terms.some(t=>t.includes(term)))partial.push(item);
    }
    list=exact.concat(partial);
    msg=list.length?'找到 '+fmt(list.length)+' 条匹配记录':'当前范围内没有匹配的访问记录';
  }
  needPoints=!points&&list.some(x=>x.raw);
  if(!needPoints)error.hidden=true;
  else if(error.hidden){
    if(searching)msg+=' · 正在加载城市坐标…';
    loadPoints();
  }
  $('rank-info').textContent=msg;
  drawLabels();markers(list);showRows();
}
function findPlaces(){
  if(!geo)return;
  if(pinned){zoom=1;project()}
  pinned=null;visible=10;highlight(active);showMatches();
}
query.oninput=e=>{if(!e.isComposing)findPlaces()};
query.oncompositionend=findPlaces;
$('place-clear').onclick=()=>{query.value='';findPlaces();query.focus()};
query.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'&&query.value){
    e.preventDefault();$('place-clear').onclick();
  }else if(e.key==='ArrowDown'||e.key==='Enter'){
    const first=$('ranks').querySelector('button');
    if(first){
      e.preventDefault();
      first.focus();
      if(e.key==='Enter'&&searching&&list.length===1)first.click();
    }
  }
};
function showList(){
  error.hidden=true;
  needPoints=false;
  const scope=active?designs.filter(r=>geoKey(r)===active):designs;
  const n=sum(scope),name=active?describe(active):(cn()?'省份和地区':'国家和地区');
  const blank=!n;
  $('rank-title').textContent=active?name:(cityMode?'城市':name);
  $('up').hidden=!active&&!cityMode;
  $('drill').hidden=active!=='CN'||cn();
  $('cities').hidden=cityMode||isPast()||!locationCount(scope);
  browse=cityMode?(isPast()?[]:regroup(scope,true)):order;
  index=null;
  pinned=null;
  let msg=active?fmt(n)+' 次浏览':'按浏览次数排序';
  if(cityMode&&!isPast()&&!blank){
    const known=locationCount(scope);
    msg=known?(active?msg+' · ':'')+'来自 '+fmt(known)+' 个城市':'暂时没有可用的城市信息';
    if(browse.some(x=>x.point))msg+='，点击定位图标可查看城市位置';
  }
  if(isPast())msg=active?msg+' · 历史记录没有城市信息':(cn()?'历史记录未细分内地省份':'历史记录仅按国家和地区汇总');
  if(blank)msg=isPast()&&cn()?'历史记录没有划分到这个省份。':'这里还没有记录到访问。';
  summary=msg;
  const includeProvinces=active==='CN'&&!cn()&&!isPast();
  $('place-search').hidden=blank||cityMode&&!includeProvinces&&!browse.some(x=>x.raw);
  query.placeholder=includeProvinces?'搜索省份或城市':cityMode?'搜索城市':cn()?(isPast()?'搜索省级地区':'搜索省份或城市'):
    (isPast()?'搜索国家或地区':'搜索国家、省份或城市');
  query.setAttribute('aria-label',query.placeholder);
  $('map-hint').textContent=active?valueText(active):(cityMode?'圆点表示城市中心位置':isPast()?'点选地区，查看次数':'点选地区，查看城市分布');
  showMatches();
}
// Titles and links are generated from the published catalogue, never from
// arbitrary request paths. Daily buckets are aligned to midnight in Beijing.
let catalogue={};
try{catalogue=JSON.parse($('popular').dataset.titles)}catch{}
const nonnegative=n=>Number.isSafeInteger(n)&&n>=0;
let pageLimit=6;
function showPages(){
  const index=$('top-pages'),club=$('page-group').value==='club';
  const field=$('page-range').value==='today'?'today':'count';
  const rows=cache.live.pages.filter(r=>Object.hasOwn(catalogue,r.page)&&
    (!club||catalogue[r.page][1])&&nonnegative(r[field])&&r[field]>0)
    .sort((a,b)=>b[field]-a[field]||a.page.localeCompare(b.page));
  index.replaceChildren();
  for(const [i,r] of rows.slice(0,pageLimit).entries()){
    const title=catalogue[r.page][0],item=make('li'),link=make('a'),name=make('span','',title);
    const bar=make('i');bar.style.width=100*r[field]/rows[0][field]+'%';
    name.append(bar);
    link.setAttribute('href',r.page==='home'?'../':'../'+r.page);
    link.append(make('em','',i+1),name,make('b','',fmt(r[field])+' 次'));
    item.append(link);index.append(item);
  }
  const n=rows.reduce((s,r)=>s+r[field],0);
  $('popular-info').textContent=(field==='today'?'今日':'累计')+(n?
    (club?'有 '+rows.length+' 篇文章被阅读':'有 '+rows.length+' 个页面被浏览')+'，共 '+fmt(n)+' 次':
    '暂无浏览记录');
  $('more-pages').hidden=pageLimit>=rows.length;
}
$('page-group').onchange=$('page-range').onchange=()=>{pageLimit=6;showPages()};
$('more-pages').onclick=()=>{pageLimit+=10;showPages()};
function showDetails(v){
  const ok=v&&Array.isArray(v.pages)&&Array.isArray(v.daily)&&v.daily.length===7&&
    v.daily.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&(nonnegative(d.count)||d.count===null))&&
    nonnegative(v.today)&&v.daily[6].count===v.today;
  for(const id of ['trend','popular','visit-shortcuts'])$(id).hidden=!ok;
  if(!ok)return;
  $('visit-today').textContent=fmt(v.today);
  const peak=Math.max(1,...v.daily.map(d=>d.count)),days=$('visit-days');
  days.replaceChildren();
  for(const d of v.daily){
    const missing=d.count===null,li=make('li',missing?'unknown':''),bar=make('i');
    const [,month,day]=d.date.split('-'),label=make('time','',Number(month)+'/'+Number(day));
    label.setAttribute('datetime',d.date);
    bar.style.height=(missing?0:82*d.count/peak)+'px';
    li.setAttribute('aria-label',Number(month)+'月'+Number(day)+'日，'+(missing?'无记录':fmt(d.count)+' 次浏览'));
    li.append(make('b','',missing?'—':fmt(d.count)),bar,label);days.append(li);
  }
  $('trend-note').textContent='按北京时间统计，今天的数据仍在更新。'+
    (v.daily.some(d=>d.count===null)?'「—」表示当天没有留存记录。':'');
  showPages();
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
// The counter may finish before the map. Compare the actual totals before
// refreshing, without resetting the selected region or refetching its shapes.
async function reconcile(){
  if(isPast()||!cache.live||expectedTotal<=cache.live.total)return;
  expectedTotal=0;
  try{
    const fresh=await liveStats(true);
    if(!isPast()){showDetails(fresh);if(geo)show()}
  }catch{} // Keep the last valid snapshot if a background update fails.
}
async function load(region=''){
  const seq=++rev;
  showDetails(isPast()?null:cache.live);
  $('coverage').textContent='正在加载访问数据…';
  $('scope-total').textContent='—';error.hidden=true;
  atlas.classList.toggle('china',cn());
  $('world-mode').setAttribute('aria-pressed',String(!cn()));
  $('china-mode').setAttribute('aria-pressed',String(cn()));
  resetSearch();needPoints=false;$('place-search').hidden=true;
  active=region;cityMode=!!region;visible=10;tipText('');zoom=1;geo=null;
  $('rank-title').textContent=cn()?'省份和地区':'国家和地区';
  land.replaceChildren();$('ranks').replaceChildren();$('rank-info').textContent='';
  for(const id of ['up','drill','cities','more'])$(id).hidden=true;
  try{
    const stats=isPast()?null:liveStats().then(result=>{
      if(seq!==rev)return;
      showDetails(result);
      reconcile();
    });
    await Promise.all([shapes(area),stats]);
    if(seq!==rev)return;
    show();
  }catch{
    if(seq!==rev)return;
    $('coverage').textContent='数据暂时不可用';error.hidden=false;
    error.querySelector('span').textContent='地图未能加载，请检查网络后重试。';
  }
}
$('world-mode').onclick=()=>{area='world';load()};
$('china-mode').onclick=$('drill').onclick=()=>{area='china';load()};
$('up').onclick=()=>{resetSearch();active='';cityMode=false;visible=10;scale(1);drawMap();showList()};
$('cities').onclick=()=>{resetSearch();cityMode=true;visible=10;drawMap();showList()};
$('more').onclick=()=>{visible+=20;showRows()};
$('period').onchange=()=>load();
$('retry').onclick=()=>{
  if(geo&&needPoints)showList();
  else load();
};
atlas.querySelectorAll('.scale i').forEach((e,i)=>e.style.backgroundColor=colors[i]);
if(window.ResizeObserver)new window.ResizeObserver(()=>{
  if(!geo)return;
  drawLabels();
  if(showingCities())markers(list);
}).observe(land);
const total=document.querySelector('[data-count="total"]');
if(total){
  function countReady(){
    const hits=Number(total.textContent.replace(/,/g,''));
    if(nonnegative(hits)){expectedTotal=hits;reconcile()}
  }
  if(total.textContent)countReady();
  else{
    const onVisit=new MutationObserver(()=>{onVisit.disconnect();countReady()});
    onVisit.observe(total,{childList:true});
  }
}
load();
})();

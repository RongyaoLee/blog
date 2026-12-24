(() => {
'use strict';
const $=id=>document.getElementById(id);
const W=1024,H=768, paper=$('paper'), view=paper.getContext('2d',{alpha:false});
const makeLayer=()=>{
  const layer=document.createElement('canvas');layer.width=W;layer.height=H;
  return layer.getContext('2d',{alpha:false,willReadFrequently:true});
};
const base=makeLayer(),work=makeLayer();
const palette=['222235','FFFFFF','9AA2B6','895335','F03F54','FF8053','FFC943','A4D645','1EB885','32C9DA','60ACFF','425CF3','9356D8','EB69B7','FFAFCA','FFDEBE'];
const pad=n=>n.toString(16).padStart(6,'0').toUpperCase(), rgb=n=>'#'+pad(n);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
let brush=0x425cf3, tool='pencil', frame=0, messageTimer, board, isReady=false;
let width=0,height=0,dpr=1,zoom=1,cx=W/2,cy=H/2,ox=0,oy=0;
let hover=null,space=false,stroke=null,drag=null,pinch=null,ignore=false;
const pointers=new Map(),past=[],future=[];
const status=$('save'),text=$('save-text'),guide=$('guide');
const toolButtons=[...document.querySelectorAll('[data-tool]')];
const names={pencil:'画笔',erase:'橡皮擦 · 恢复底图',pan:'拖动以移动画布',eyedrop:'点击画布取色'};
function hint(message,delay=1800){
  clearTimeout(messageTimer);$('hint').textContent=message;
  if(delay)messageTimer=setTimeout(()=>$('hint').textContent='',delay);
}
const states={loading:'正在同步',saving:'保存中',synced:'已同步',offline:'离线',limited:'稍后保存',error:'点击重试'};
function notify(state,count){
  status.dataset.state=state;
  status.title=count?'待保存 '+count+' 个像素，点击重新同步':'点击同步最新画面';
  text.textContent=states[state]||states.error;
}
status.onclick=()=>{if(board){board.retry();hint(status.title)}};
$('help').onclick=()=>guide.showModal();
$('close').onclick=()=>guide.close();
guide.addEventListener('click',e=>{if(e.target===guide&&e.target.getBoundingClientRect){
  const r=guide.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)guide.close();
}});
function cursor(){
  paper.style.cursor=pinch||drag?'grabbing':space||tool==='pan'?'grab':tool==='eyedrop'?'copy':'crosshair';
}
function choose(id,show=true){
  tool=id;
  for(const btn of toolButtons)btn.setAttribute('aria-pressed',String(id===btn.id));
  if(show)hint(names[id],1050);
  cursor();draw();
}
for(const btn of toolButtons)btn.onclick=()=>choose(btn.id);
function select(color){
  brush=color;
  const hex=pad(color),custom=!palette.includes(hex);
  $('hex').textContent=rgb(color);
  document.documentElement.style.setProperty('--selected',rgb(color));
  $('custom').value=rgb(color);
  $('mix').classList.toggle('chosen',custom);
  $('mix').style.setProperty('--custom',custom?rgb(color):'#fff');
  for(const btn of $('swatches').children)btn.setAttribute('aria-pressed',String(hex===btn.dataset.hex));
  choose('pencil',false);
}
for(const hex of palette){
  const btn=document.createElement('button');
  btn.type='button';btn.title='#'+hex;btn.dataset.hex=hex;btn.setAttribute('aria-label','颜色 #'+hex);
  const c=parseInt(hex,16);
  btn.style.setProperty('--paint','#'+hex);
  btn.style.setProperty('--dot',((c>>16)*.299+(c>>8&255)*.587+(c&255)*.114)>150?'#25273a':'white');
  btn.onclick=()=>select(c);
  $('swatches').append(btn);
}
$('custom').oninput=e=>select(parseInt(e.target.value.slice(1),16));
function draw(){
  if(!frame)frame=requestAnimationFrame(render);
}
const inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
const toCell=(x,y)=>[Math.floor((x-ox)/zoom),Math.floor((y-oy)/zoom)];
function camera(){
  const gutterX=Math.min(90,width*.18),gutterY=Math.min(110,height*.19);
  const dx=Math.max(0,(W-(width-2*gutterX)/zoom)/2),dy=Math.max(0,(H-(height-2*gutterY)/zoom)/2);
  cx=clamp(cx,W/2-dx,W/2+dx);cy=clamp(cy,H/2-dy,H/2+dy);
  ox=Math.round((width/2-cx*zoom)*dpr)/dpr;
  oy=Math.round((height/2-cy*zoom)*dpr)/dpr;
  $('scale').textContent=Math.round(zoom*100)+'%';
  $('plus').disabled=zoom>=48;
  $('minus').disabled=zoom<=minZoom();
  draw();
}
const minZoom=()=>Math.min(.5,(width-28)/W,(height-40)/H);
function center(all=false){
  cx=W/2;cy=H/2;
  const mobile=width<=720&&height>560, landscape=height<=560;
  if(all){
    const mw=mobile?width-30:width-164, mh=height-(mobile?300:landscape?128:196);
    zoom=Math.max(.1,Math.min(mw/W,mh/H));
  }else{
    const fit=Math.min(width*(mobile ? .88 : .57)/288,height*(mobile ? .42 : .5)/192);
    zoom=clamp(Math.round(fit*2)/2,.75,3);
  }
  hover=null;camera();
}
function resize(){
  const first=!width||Math.abs(width-innerWidth)>120;
  width=paper.clientWidth||innerWidth;height=paper.clientHeight||innerHeight;
  dpr=Math.min(devicePixelRatio||1,2.5);
  paper.width=Math.round(width*dpr);paper.height=Math.round(height*dpr);
  if(first)center();else camera();
}
function scaleAt(value,x=width/2,y=height/2){
  const tx=(x-ox)/zoom,ty=(y-oy)/zoom;
  zoom=clamp(value,minZoom(),48);
  cx=tx-(x-width/2)/zoom;cy=ty-(y-height/2)/zoom;hover=null;camera();
}
$('plus').onclick=()=>scaleAt(zoom*1.5);
$('minus').onclick=()=>scaleAt(zoom/1.5);
$('scale').onclick=()=>center(true);
$('home').onclick=()=>center();
paper.addEventListener('wheel',e=>{
  e.preventDefault();
  if(!stroke)scaleAt(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?20:1),-150,150)*(e.ctrlKey ? .012 : .003)),e.clientX,e.clientY);
},{passive:false});
function render(){
  frame=0;
  view.setTransform(dpr,0,0,dpr,0,0);
  view.fillStyle='#f0f2f7';view.fillRect(0,0,width,height);
  view.imageSmoothingEnabled=false;
  view.drawImage(work.canvas,ox,oy,W*zoom,H*zoom);
  if(zoom>=7){
    const x0=Math.max(0,Math.floor(-ox/zoom)),x1=Math.min(W,Math.ceil((width-ox)/zoom));
    const y0=Math.max(0,Math.floor(-oy/zoom)),y1=Math.min(H,Math.ceil((height-oy)/zoom));
    view.beginPath();view.strokeStyle='#29325726';view.lineWidth=1/dpr;
    for(let x=x0;x<=x1;x++){const xx=(Math.round((ox+x*zoom)*dpr)+.5)/dpr;view.moveTo(xx,oy);view.lineTo(xx,oy+H*zoom)}
    for(let y=y0;y<=y1;y++){const yy=(Math.round((oy+y*zoom)*dpr)+.5)/dpr;view.moveTo(ox,yy);view.lineTo(ox+W*zoom,yy)}
    view.stroke();
  }
  if(hover&&inside(...hover)&&!drag&&!pinch&&!space&&tool!=='pan'){
    const [x,y]=hover,l=ox+x*zoom,t=oy+y*zoom;
    view.lineWidth=1.5;view.strokeStyle='#fff';view.strokeRect(l-1.5,t-1.5,zoom+3,zoom+3);
    view.lineWidth=1;view.strokeStyle=tool==='pencil'&&brush!==0xffffff?rgb(brush):'#202235';
    view.strokeRect(l-1,t-1,zoom+2,zoom+2);
    $('coords').textContent=x+', '+y;
  }else $('coords').textContent='1024 × 768';
}
function change(index,color){
  const x=index%W,y=Math.floor(index/W);
  if(color===null)work.drawImage(base.canvas,x,y,1,1,x,y,1,1);
  else{work.fillStyle=rgb(color);work.fillRect(x,y,1,1)}
  draw();
}
function historyState(){
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;
}
function history(from,to){
  if(!from.length||stroke||!board)return;
  const step=from.pop(),inverse=[];
  for(const [i,previous,current] of step){
    if(board.get(i)!==current)continue;
    if(board.paint(i,previous))inverse.push([i,current,previous]);
  }
  if(inverse.length)to.push(inverse);
  if(inverse.length!==step.length)hint('其他人改动过的像素已跳过');
  historyState();draw();
}
$('undo').onclick=()=>history(past,future);
$('redo').onclick=()=>history(future,past);
function mark(x,y){
  if(!inside(x,y)||!stroke)return;
  const index=y*W+x;
  if(stroke.old.has(index))return;
  const old=board.get(index);
  if(old===stroke.color)return;
  if(board.paint(index,stroke.color))stroke.old.set(index,old);
}
function paintTo(pos){
  const [x,y]=pos;
  if(!stroke.last||!inside(x,y))mark(x,y);
  else{
    const [a,b]=stroke.last,steps=Math.max(Math.abs(x-a),Math.abs(y-b));
    for(let i=1;i<=steps;i++)mark(Math.round(a+(x-a)*i/steps),Math.round(b+(y-b)*i/steps));
  }
  stroke.last=inside(x,y)?pos:null;
}
function finish(){
  if(!stroke)return;
  if(stroke.old.size){
    past.push(Array.from(stroke.old,([i,c])=>[i,c,stroke.color]));
    if(past.length>48)past.shift();
    future.length=0;historyState();
  }
  stroke=null;
}
function sample(pos){
  if(!inside(...pos))return;
  const [r,g,b]=work.getImageData(...pos,1,1).data;
  select((r<<16)|(g<<8)|b);hint('已吸取 '+rgb(brush));
}
function startStroke(pos){
  if(!board||!isReady)return;
  if(tool==='eyedrop'){sample(pos);return}
  stroke={old:new Map(),color:tool==='erase'?null:brush,last:null};paintTo(pos);
}
function touches(){
  const [[a,b],[x,y]]=[...pointers.values()].slice(0,2);
  return {x:(a+x)/2,y:(b+y)/2,d:Math.max(1,Math.hypot(x-a,y-b))};
}
let touchStart=null;
paper.addEventListener('contextmenu',e=>e.preventDefault());
paper.addEventListener('pointerdown',e=>{
  if(!isReady||e.button>2)return;
  e.preventDefault();paper.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size>=2){
    finish();touchStart=drag=hover=null;ignore=true;
    const {x,y,d}=touches();pinch={x:(x-ox)/zoom,y:(y-oy)/zoom,z:zoom,d};cursor();draw();return;
  }
  if(space||e.button!==0||tool==='pan'){
    drag={x:e.clientX,y:e.clientY,cx,cy};cursor();return;
  }
  hover=toCell(e.clientX,e.clientY);
  // Wait for movement or release so a two-finger pinch does not add a dot.
  if(e.pointerType==='touch')touchStart=hover;
  else startStroke(hover);
  draw();
});
paper.addEventListener('pointermove',e=>{
  if(pointers.has(e.pointerId))pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&pointers.size>=2){
    const {x,y,d}=touches();
    zoom=clamp(pinch.z*d/pinch.d,minZoom(),48);cx=pinch.x-(x-width/2)/zoom;cy=pinch.y-(y-height/2)/zoom;
    camera();return;
  }
  if(ignore)return;
  if(drag){
    cx=drag.cx-(e.clientX-drag.x)/zoom;cy=drag.cy-(e.clientY-drag.y)/zoom;camera();return;
  }
  hover=toCell(e.clientX,e.clientY);
  if(touchStart&&pointers.has(e.pointerId)&&
      Math.hypot(hover[0]-touchStart[0],hover[1]-touchStart[1])*zoom>=4){
    startStroke(touchStart);touchStart=null;
  }
  if(stroke&&pointers.has(e.pointerId))paintTo(hover);
  draw();
});
function release(e){
  if(!pointers.has(e.pointerId))return;
  if(!ignore&&e.type==='pointerup'){
    if(touchStart)startStroke(touchStart);
    if(stroke&&!touchStart)paintTo(toCell(e.clientX,e.clientY));
  }
  pointers.delete(e.pointerId);
  touchStart=pinch=drag=null;finish();
  if(!pointers.size)ignore=false;
  if(e.pointerType==='touch')hover=null;
  cursor();draw();
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])paper.addEventListener(type,release);
paper.addEventListener('pointerleave',()=>{hover=null;draw()});
window.addEventListener('blur',()=>{finish();space=ignore=false;pinch=drag=touchStart=hover=null;pointers.clear();cursor();draw()});
window.addEventListener('keyup',e=>{if(e.code==='Space'){space=false;cursor()}});
window.addEventListener('keydown',e=>{
  if(guide.open||e.target.tagName==='INPUT'||!isReady)return;
  const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  if(mod&&key==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();return}
  if(mod||e.altKey||stroke)return;
  if(e.code==='Space'&&!['BUTTON','A'].includes(e.target.tagName)){e.preventDefault();space=true;cursor();return}
  const id={b:'pencil',e:'erase',i:'eyedrop',h:'pan','0':'home','+':'plus','=':'plus','-':'minus'}[key];
  if(typeof id==='string'){e.preventDefault();$(id).click();return}
  if(e.target!==paper)return;
  if(e.key.startsWith('Arrow')){
    e.preventDefault();const [x,y]=hover||[Math.floor(cx),Math.floor(cy)];
    hover=[clamp(x+Number(key==='arrowright')-Number(key==='arrowleft'),0,W-1),
      clamp(y+Number(key==='arrowdown')-Number(key==='arrowup'),0,H-1)];
    draw();
  }else if(key==='enter'&&hover&&tool!=='pan'){
    e.preventDefault();startStroke(hover);finish();
  }
});
$('download').onclick=()=>work.canvas.toBlob(blob=>{
  if(!blob)return;
  const link=document.createElement('a');
  link.download='shuijing-pixel.png';link.href=URL.createObjectURL(blob);link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),20000);
});
async function init(){
  base.fillStyle='#fff';base.fillRect(0,0,W,H);
  work.drawImage(base.canvas,0,0);select(brush);resize();
  window.addEventListener('resize',resize);
  const img=$('art');
  try{
    await img.decode();
    base.drawImage(img,(W-img.naturalWidth)/2,(H-img.naturalHeight)/2);
  }catch{hint('底图没有加载成功，请刷新重试。',0);notify('error',0);status.onclick=()=>location.reload();return}
  work.drawImage(base.canvas,0,0);draw();
  if(!window.connectPixelBoard){hint('同步组件未加载，请刷新重试。',0);notify('error',0);status.onclick=()=>location.reload();return}
  board=window.connectPixelBoard({change,status:notify});
  $('download').disabled=false;isReady=true;
  hint(matchMedia('(pointer: coarse)').matches?'点按涂色 · 双指移动和缩放':'点击涂色 · 滚轮缩放 · 空格拖动',4000);
}
init();
})();

(() => {
'use strict';
const el=id=>document.getElementById(id);
const seed=[
 '愿你下次抬头，刚好看见今年的第一场雪。',
 '祝你回家的那趟车准点，车窗边的位置正好空着。',
 '希望你在意的人，刚好也想给你发消息。',
 '愿你打开冰箱的时候，发现还剩一块喜欢的蛋糕。',
 '送你一张今天可以早点睡的通行证。圣诞快乐！',
 '愿你这一年的认真，都能在意想不到的地方开花。',
 '祝你今年的最后一次考试，翻开卷子就想笑。',
 '想了很久的那件事，明年找个晴天去做吧。',
 '希望你和很久没见的朋友，很快就能坐到同一张餐桌旁。',
 '祝你在陌生的城市，也有一家记得你口味的小店。',
 '愿你喜欢的乐队刚好来巡演，你也刚好抢到票。',
 '今晚星星有点忙，我替它说一句，你辛苦啦。',
 '希望明年这个时候，你正过着现在偷偷期待的生活。',
 '愿冬天的风吹散烦恼，留下烤红薯的香气。',
 '送你一盏小灯。夜路再长，也有一小段是亮的。',
 '祝你圣诞快乐，也祝你过完圣诞的每个普通日子都快乐。',
 '愿你想说的话有人听，想分享的照片有人回。',
 '希望新年第一天，你是睡到自然醒的。',
 '若你正在赶路，祝你一路平安，热汤还在等你。',
 '这颗彩蛋里藏着一个长长的拥抱，请查收。',
 '愿你再忙，也有时间认真地看一场日落。',
 '祝你推开门有好天气，收起伞有好消息。',
 '希望今年遗憾错过的风景，来年有人陪你重看。',
 '愿你每次说“下次见”，都已经约好了下一次。',
 '送你今晚最亮的一颗星，留着许自己的愿望。',
 '祝你喜欢的猫愿意主动走过来蹭蹭你。',
 '愿你往后做选择时，少一些害怕，多一点喜欢。',
 '祝你打开邮箱，收到等了很久的那封好消息。',
 '愿这一季的雪，轻轻落在你最喜欢的那条路上。',
 '愿你和家人常有平安夜，常有团圆饭。',
 '祝你偶尔也能像小时候那样，为一件小事开心一整天。'
].map((message,i)=>({id:-(i+1),message,avatar:[0,1,4,3,2,1,5][i%7]}));
const reader=el('reader'),writer=el('writer'),form=writer.querySelector('form'),field=form.elements.message;
const name=form.elements.nickname,submit=form.querySelector('[type=submit]'),feedback=el('feedback'),notice=feedback.textContent;
const key='shuijing:christmas:2026',picker=el('colors'),store=window.wishStore;
let pool=seed.slice(),ids=[],previous,live=[],mine,colour=0,busy=false,toastTimer;
const roll=()=>(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296);
function toast(t){el('status').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el('status').textContent='',2900)}
function display(focus=false){
  const guests=live.map(m=>({...m,mine:m.id===mine}));
  pool=guests.concat(seed);ids=[];
  // Visitors take the most prominent places first. Next and random also reach the back rows.
  window.pine.hang(pool.slice(0,31),focus);
}
function read(m){
  previous=m.id;
  el('keepsake').className='c'+m.avatar;
  const icon=document.createElement('span');icon.className='ball';
  el('keepsake').replaceChildren(icon);
  reader.querySelector('blockquote').textContent=m.message;
  el('from').textContent=m.id<0?'来自小站':'来自 '+m.nickname;
  if(!reader.open)reader.showModal();
}
window.readOrnament=read;
function next(){
  if(!ids.length)ids=pool.filter(m=>m.id!==previous);
  const i=Math.floor(roll()*ids.length);
  const picked=ids.splice(i,1)[0];
  if(picked)read(picked);
}
function count(){
  const n=[...field.value].length;
  el('limit').textContent=n+' / 80';
  el('limit').style.color=n>80?'#ffaaa7':'';
  submit.disabled=busy||n>80;
}
function save(){
  try{
    if(field.value)sessionStorage.setItem(key,JSON.stringify([field.value,colour]));
    else sessionStorage.removeItem(key);
  }catch{}
}
function choose(i){
  colour=i;
  Array.from(picker.children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
}
['冬青红','星光金','松石绿','樱花粉','冰湖蓝','丁香紫'].forEach((t,i)=>{
  const b=document.createElement('button'),ball=document.createElement('span');
  b.type='button';b.setAttribute('aria-label',t);b.title=t;
  ball.className='ball c'+i;b.append(ball);
  b.onclick=()=>{if(!busy){choose(i);save()}};
  picker.append(b);
});
choose(0);
try{
  const [text,c]=JSON.parse(sessionStorage.getItem(key)||'[]');
  if(typeof text==='string'&&Number.isInteger(c)&&c>=0&&c<6){field.value=text;choose(c)}
}catch{}
count();
field.addEventListener('input',()=>{count();save()});
function write(){
  if(reader.open)reader.close();
  feedback.textContent=notice;
  writer.showModal();
  field.focus({preventScroll:true});
}
el('write').onclick=el('reply').onclick=write;
el('draw').onclick=el('next').onclick=next;
for(const dialog of [reader,writer]){
  dialog.querySelector('.close').onclick=()=>{if(!busy)dialog.close()};
  dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
  dialog.addEventListener('click',e=>{
    if(busy||e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
}
let generation=0,fetching=false;
async function refresh(){
  if(fetching||busy)return;
  fetching=true;
  const id=++generation;
  try{
    const messages=await store.list();
    if(id!==generation)return;
    if(messages.map(m=>m.id).join()!==live.map(m=>m.id).join()){
      live=messages;display();
    }
    el('network').hidden=true;
  }catch{
    if(id===generation)el('network').hidden=false;
  }finally{
    fetching=false;window.pine.resize();
  }
}
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const message=field.value.trim(),nickname=name.value.trim();
  if(busy)return;
  if(!message||[...message].length>80){feedback.textContent='写下 1 到 80 个字的祝福吧。';field.focus();return}
  generation++;save();
  busy=submit.disabled=field.readOnly=name.readOnly=true;
  feedback.textContent='正在把祝福挂到树上…';
  try{
    const item=await store.add({message,nickname,website:form.elements.website.value,avatar:colour});
    mine=item.id;
    live=[item,...live.filter(x=>x.id!==mine)].slice(0,60);
    field.value='';save();
    el('network').hidden=true;
    writer.close();display(true);window.pine.resize();
    toast('挂好啦，树正中发光的那颗就是你的。');
  }catch(err){
    feedback.textContent=err.message||'暂时无法挂上祝福，请稍后重试。';
  }finally{busy=field.readOnly=name.readOnly=false;count()}
});
display();refresh();
el('network').querySelector('button').onclick=refresh;
window.addEventListener('online',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(()=>{if(!document.hidden&&!reader.open&&!writer.open)refresh()},120000);
})();

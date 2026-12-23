(() => {
'use strict';
const area=document.querySelector('.comments[data-api]');
if(!area)return;
const sameOrigin=area.dataset.api==='/api/comments';
const endpoint=sameOrigin ? new URL('/api/comments',location.origin) : new URL('/comments',area.dataset.api);
endpoint.searchParams.set('topic',area.dataset.topic);
const secondary=sameOrigin && area.dataset.secondary ? new URL('/comments',area.dataset.secondary) : null;
if(secondary)secondary.search=endpoint.search;
let preferred=endpoint;

// A small reserved range keeps existing animal seeds stable across releases.
const portraitBase=2147483600;
const faceNames=['初音未来','毛利兰','四宫辉夜','藤原千花',
  '栗色卷发与眼镜','双丸子头','蓬松卷发','紫色长发与眼镜',
  '黑色中分短发','长辫与圆眼镜','银发与眼镜','高马尾',
  '棕色短发与眼镜','樱桃发夹','蓝色挑染','金色卷发与眼镜',
  '奶龙','我的刀盾狗','铃铛白猫','五条悟',
  '小橘猫','三花猫','奶牛猫','小黑猫',
  '银渐层','布偶猫','暹罗猫','灰白猫',
  '狸花猫','玳瑁猫','英短蓝猫','金渐层',
  '小狐狸','兔子','青蛙','小熊','花猫','熊猫','企鹅','猫头鹰'];
const faceIndex=n=>n>=portraitBase&&n<portraitBase+32?n-portraitBase:32+n%8;
function face(seed) {
  const index=faceIndex(seed);
  if(index<32){
    const tile=index%16;
    const frame=make('span','sj-face sj-portrait'), img=make('img');
    img.alt=faceNames[index];
    img.decoding='async';
    img.loading='lazy';
    img.style.left=-(tile%4)*100+'%';
    img.style.top=-Math.floor(tile/4)*100+'%';
    img.onerror=()=>frame.replaceWith(face(index));
    img.src=index<16?area.dataset.portraits:area.dataset.extras;
    frame.append(img);
    return frame;
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 20;
  canvas.className = 'sj-face';
  canvas.style.imageRendering = 'pixelated';
  canvas.setAttribute('aria-hidden', 'true');
  const g = canvas.getContext('2d');
  const kind = seed % 8;
  if(!g)return make('span','sj-face',['🦊','🐰','🐸','🐻','🐱','🐼','🐧','🦉'][kind]);
  let state = (seed ^ 0x6ac9956d) >>> 0;
  function pick(a) {
    state = (Math.imul(state ^ (state >>> 16), 0x45d9f3b) + 0x7491) >>> 0;
    return a[(state >>> 12) % a.length];
  }
  const [bg, fur, shade, ink] = [
    ['#a5e3e0', '#ff984e', '#c65a36', '#462942'], // fox
    ['#bcbae9', '#fff5e4', '#e5b1bd', '#49334f'], // rabbit
    ['#f9dea1', '#9dd873', '#559a68', '#1e4342'], // frog
    ['#a7d5f4', '#c68a57', '#955939', '#472d32'], // bear
    ['#ffc6ab', '#8588c0', '#565780', '#292746'], // tabby
    ['#b6e2be', '#fff8e8', '#d6c7b6', '#2c3043'], // panda
    ['#f8cb79', '#38567f', '#22345a', '#152343'], // penguin
    ['#f8c4d4', '#ac77ae', '#754980', '#372844']  // owl
  ][kind];
  const milk = '#fff3da', blush = pick(['#ef8c8d', '#f69786', '#ffafa9']);
  const scarf = pick(['#e55057', '#169b91', '#7b59ac', '#337bc4', '#dd7b31']);
  const paper = pick([bg, bg, '#a9dedd', '#bdd2fb', '#f7d6a8', '#f4c9dd']);
  const pen = (x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h); };
  const dot = (x,y,c) => pen(x,y,1,1,c);
  const pair = (x,y,w,h,c) => { pen(x,y,w,h,c); pen(20-x-w,y,w,h,c); };
  const oval = (y, widths, c) => widths.forEach((r,i) => pen(10-r,y+i,2*r,1,c));
  const roundEars = (x,y,c) => {
    pair(x+1,y,4,6,c);
    pair(x,y+1,6,4,c);
  };
  pen(0,0,20,20,paper);
  dot(1,8,milk); dot(18,15,milk);
  pen(4,16,12,4,ink); pen(5,17,10,3,fur);
  if (kind===1) {
    pair(5,0,2,9,ink); pair(4,1,4,8,ink);
    pair(5,1,2,7,fur); pair(6,2,1,5,blush);
  } else if (kind===3 || kind===5) {
    roundEars(2,3,ink);
    if (kind===3) { pair(3,4,4,4,fur); pair(4,5,2,2,shade); }
  } else if ([0,4,7].includes(kind)) {
    for (let i=0;i<7;i++) pair(2,2+i,Math.min(2+i,7),1,ink);
    for (let i=0;i<5;i++) pair(3,4+i,1+i,1,fur);
    pair(4,6,1,2,kind===7?shade:blush);
    pair(4,7,2,1,kind===7?shade:blush);
  }
  const shape = kind===0 ? [3,5,6,7,8,9,8,7,6,5,4,3] :
                kind===2 ? [4,6,7,8,9,9,9,9,8,7,6,4] :
                kind===6 ? [3,5,6,7,7,8,8,8,8,8,7,6,4] :
                           [4,6,7,7,8,8,8,8,8,7,6,4];
  const top = 17-shape.length;
  oval(top,shape,ink);
  const inner = shape.slice(1,-1).map(w=>w-1);
  oval(top+1,inner,shade);
  oval(top+1,inner.slice(0,-1),fur);
  let eyeY=10, eyeX=6;
  if (kind===0) {
    oval(12,[6,5,4,3],milk);
    pair(2,10,2,1,milk); pair(3,11,3,1,milk);
    pen(8,11,4,2,fur);
  } else if (kind===2) {
    roundEars(3,3,ink); pair(4,4,4,5,fur); pair(3,5,6,4,fur);
    pair(4,5,4,4,milk); eyeY=6; eyeX=5;
    oval(14,[5,3],'#d8ef95');
  } else if (kind===3) {
    oval(11,[2,3,3,3,2],milk);
    pair(5,8,2,1,shade);
  } else if (kind===4) {
    pen(9,6,2,3,shade); pair(6,6,1,2,shade);
    pair(3,10,2,1,shade); pair(3,12,2,1,shade);
    oval(12,[2,4,4,3],milk);
  } else if (kind===5) {
    pair(5,8,3,5,ink); pair(4,9,5,3,ink);
    pair(6,9,2,3,'#626178');
  } else if (kind===6 || kind===7) {
    pair(5,8,4,6,milk); pair(4,9,6,4,milk);
    oval(12,[5,6,5,3],milk);
    if (kind===7) {
      pair(4,7,3,1,shade); pair(6,8,3,1,shade);
      pair(5,9,4,4,'#ffce62');
    }
  }
  const wink = pick([false,false,false,false,false,true]);
  for (const x of [eyeX,18-eyeX]) {
    if (wink && x>9) {
      pen(x,eyeY+1,2,1,ink); dot(x-1,eyeY,ink);
    } else {
      pen(x,eyeY,2,kind===7?3:2,ink);
      dot(x,eyeY,'#ffffff');
    }
  }
  if (kind===2) {
    pen(7,12,6,1,ink); pair(6,11,1,1,ink); pair(4,10,2,1,blush);
  } else if (kind>=6) {
    pen(8,12,4,1,'#ffb245'); pen(9,13,2,1,'#df692b');
    if (kind===6) pair(5,12,2,1,blush);
  } else {
    pair(4,12,2,1,blush);
    pen(9,12,2,1,kind===1?blush:ink);
    if (kind===1 || kind===4) { pair(8,14,1,1,ink); pen(9,13,2,1,ink); }
    else { pen(9,13,2,1,ink); if (kind===3) pen(8,14,4,1,ink); }
  }
  pen(5,17,10,2,scarf); pen(12,18,2,2,scarf);
  pen(7,17,3,1,milk); dot(13,18,milk);
  if (pick([true,false])) {
    const x=pick([1,18]);
    pen(x-1,1,3,1,'#fff9db'); pen(x,0,1,3,'#fff9db');
  }
  return canvas;
}

const make=(tag,cls,content)=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(content!==undefined)n.textContent=content;
  return n;
};
const list=area.querySelector('.thread'), form=area.querySelector('form');
const state=area.querySelector('.sj-notice'), result=area.querySelector('.sj-result');
const send=form.querySelector('[type="submit"]'), more=area.querySelector('.sj-more');
const shuffle=form.querySelector('.sj-shuffle'), draft=form.elements.message;
const browse=form.querySelector('.sj-browse'), gallery=form.querySelector('#sj-avatars');
const randomInt=()=>crypto.getRandomValues(new Uint32Array(1))[0]>>>1;
const choicesForFace=faceNames.map((_,i)=>i<32?portraitBase+i:((randomInt()&0x3ffffff8)|(i-32)));
const styles=form.querySelector('.sj-styles');
const albums=['精选','人物','猫咪','动物'];
const albumOf=i=>i<4?0:i<16?1:i<20?0:i<32?2:3;
function showAlbum(id){
  Array.from(styles.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===id)));
  Array.from(gallery.children).forEach((button,i)=>button.hidden=albumOf(i)!==id);
  gallery.dataset.size=String(id===1||id===2?12:8);
}
let seed, bag=[];
function selectFace(index) {
  seed=choicesForFace[index];
  bag=bag.filter(i=>i!==index);
  shuffle.replaceChildren(face(seed));
  shuffle.title=faceNames[index]+' · 点击头像可更换';
  Array.from(gallery.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
}
function newFace(){
  if(!bag.length)bag=choicesForFace.map((_,i)=>i).filter(i=>choicesForFace[i]!==seed);
  selectFace(bag[randomInt()%bag.length]);
}
function openGallery(open){
  if(open&&!gallery.children.length){
    albums.forEach((name,id)=>{
      const category=make('button','',name);
      category.type='button';
      category.onclick=()=>showAlbum(id);
      styles.append(category);
    });
    choicesForFace.forEach((value,index)=>{
      const option=make('button');
      option.type='button';
      option.title=faceNames[index];
      option.setAttribute('aria-label','使用'+faceNames[index]+'头像');
      option.setAttribute('aria-pressed',String(seed===value));
      option.append(face(value));
      option.onclick=()=>{selectFace(index);openGallery(false);browse.focus({preventScroll:true})};
      gallery.append(option);
    });
    showAlbum(0);
  }
  styles.hidden=gallery.hidden=!open;
  browse.textContent=open?'收起':'选头像';
  browse.setAttribute('aria-expanded',String(open));
}
newFace();
shuffle.onclick=newFace;
browse.onclick=()=>openGallery(gallery.hidden);
for(const container of [styles,gallery])container.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'){openGallery(false);browse.focus({preventScroll:true})}
});
draft.addEventListener('focus',()=>openGallery(false));

// Keep unfinished text in this tab only. Never replay a write after a timeout.
const draftKey='sj:draft:'+area.dataset.topic;
const parentKey=draftKey+':parent';
const banner=make('div','sj-reply-context'),preview=make('div','sj-reply-body');
const targetName=make('strong'),snippet=make('p'),cancelReply=make('button','sj-cancel-reply','取消回复');
cancelReply.type='button';
preview.setAttribute('role','status');
preview.append(targetName,snippet);banner.append(preview,cancelReply);
banner.hidden=true;form.prepend(banner);
let responding=null;
function excerpt(message){
  const chars=Array.from((message||'').replace(/\s+/g,' ').trim());
  return chars.length>90?chars.slice(0,90).join('')+'…':chars.join('');
}
function replyMode(target){
  responding=target;
  banner.hidden=!target;
  targetName.textContent=target?'回复 @'+target.nickname:'';
  snippet.textContent=target?excerpt(target.message):'';
  send.textContent=target?'发表回复':'发表评论';
}
function address(target){
  if(send.disabled)return;
  result.textContent='';
  replyMode(target);saveDraft();
  form.scrollIntoView?.({block:'center',behavior:'instant'});
  draft.focus({preventScroll:true});
}
cancelReply.onclick=()=>address(null);
function saveDraft() {
  try {
    if(draft.value)sessionStorage.setItem(draftKey,draft.value);
    else sessionStorage.removeItem(draftKey);
    if(responding&&draft.value)sessionStorage.setItem(parentKey,JSON.stringify([responding.id,responding.nickname]));
    else sessionStorage.removeItem(parentKey);
  }catch{}
}
try{
  if(!draft.value)draft.value=sessionStorage.getItem(draftKey)||'';
  const [id,nickname]=JSON.parse(sessionStorage.getItem(parentKey)||'[]');
  if(draft.value&&Number.isSafeInteger(id)&&id>0&&typeof nickname==='string')replyMode({id,nickname});
}catch{}
draft.addEventListener('input',saveDraft);
window.addEventListener('pagehide',saveDraft);

// Keep the picker local. Only the selected group creates buttons.
const groups = {
  '常用': '😊 😂 🥰 🥹 😎 🤔 😭 🥳 👍 👏 🙏 🤝 🫶 ❤️ ✨ 🎉 🔥 🌹 🍵 🐱 🎈 💯 🌙 ⭐',
  '表情': '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😋 😜 🤪 🤗 🤭 🫢 🫣 🤔 🫡 🤫 🫠 😶 😏 😒 🙄 😬 😮‍💨 😴 😪 🥱 🤓 🧐 😎 🥳 🤩 🥹 🥺 😳 😮 😱 😨 😰 😢 😭 😤 😡 🤯 🥵 🥶 😵‍💫 🤧 😷 🤡 👻 🤖 👽 💩',
  '手势': '👋 🤚 🖐️ ✋ 🖖 🫶 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 🫵 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💪 👀',
  '动物': '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐣 🐧 🐦 🐤 🦆 🦉 🦄 🐝 🦋 🐌 🐢 🐙 🐬 🐳 🦕 🦖 🐈‍⬛ 🐾',
  '生活': '🌱 🍀 🌸 🌹 🌻 🍁 🌙 ☀️ ⭐ 🌈 ❄️ 🌊 🎈 🎉 🎁 🎂 🎶 🎧 🎮 🏀 ⚽ 🚲 🚀 💻 📚 📷 ✏️ 💡 🍎 🍓 🍉 🍒 🍑 🍋 🍇 🍊 🍔 🍟 🍕 🍜 🍣 🍙 🥟 🍞 🍰 🍦 🍪 🍩 ☕ 🍵 🧋 🥤',
  '符号': '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🩷 💖 💕 💔 ❤️‍🔥 💯 🔥 ✨ 💫 💬 💤 ✅ ❌ ❓ ❗ ⚠️ ✔ ✖ ♥ ♡ ★ ☆ ✦ ✧ ☀ ☾ ♪ ♫ ∞ ≈ ≠ ± × ÷ ↔ ↑ ↓ ← → ↗',
  '颜文字': '(๑•̀ㅂ•́)و✧|(*´▽`*)|٩(ˊᗜˋ*)و|(｡･ω･｡)ﾉ♡|ʕ•ᴥ•ʔ|(ฅ^·ﻌ·^ฅ)|(●’◡’●)ﾉ|(づ｡◕‿‿◕｡)づ|ヾ(≧▽≦*)o|( •̀ ω •́ )✧|(〃∀〃)|(￣▽￣)／|(´･ω･`)|(╥﹏╥)|QAQ|Σ(°△°‖)︴|╮(￣▽￣)╭|(〜￣▽￣)〜'
};
for(const key in groups)groups[key]=groups[key].split(key==='颜文字'?'|':' ');
const symbols = new Set(Object.values(groups).flat());
let recent = [];
try {
  const saved = JSON.parse(localStorage.getItem('sj-emoji'));
  if(Array.isArray(saved)) recent = saved.filter(s=>symbols.has(s)).slice(0,16);
} catch {}
function control(text,cls) {
  const button = make('button',cls,text);
  button.type='button';
  return button;
}
const picker=make('div','sj-picker'), panel=make('div','sj-palette');
const toggle=control('表情','sj-toggle'), tabs=make('div','sj-categories'), choices=make('div','sj-options');
const smile=make('span','','☺︎');
smile.setAttribute('aria-hidden','true');
toggle.prepend(smile);
panel.id='sj-emoji-panel';
panel.hidden=true;
toggle.setAttribute('aria-controls',panel.id);
toggle.setAttribute('aria-expanded','false');
tabs.setAttribute('role','group');
tabs.setAttribute('aria-label','表情分类');
choices.setAttribute('role','group');
panel.append(tabs,choices);
picker.append(toggle,panel);
draft.after(picker);
let selected='常用', composing=false;
const lengthWarning='剩余字数不足，请删减后再插入。';
draft.addEventListener('input',()=>{if(result.textContent===lengthWarning)result.textContent=''});
draft.addEventListener('compositionstart',()=>{composing=true});
draft.addEventListener('compositionend',()=>{composing=false});
function closePicker(){
  panel.hidden=true;
  toggle.setAttribute('aria-expanded','false');
}
function insertSymbol(symbol){
  if(composing)return;
  const {selectionStart:start,selectionEnd:end,maxLength}=draft;
  if(maxLength>=0 && draft.value.length-(end-start)+symbol.length>maxLength){
    result.textContent=lengthWarning;
    return;
  }
  draft.setRangeText(symbol,start,end,'end');
  draft.dispatchEvent(new Event('input',{bubbles:true}));
  recent=[symbol,...recent.filter(s=>s!==symbol)].slice(0,16);
  try{localStorage.setItem('sj-emoji',JSON.stringify(recent))}catch{}
  closePicker();
  draft.focus({preventScroll:true});
  draft.setSelectionRange(start+symbol.length,start+symbol.length);
  saveDraft();
}
function showGroup(name){
  selected=name;
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.textContent===name));
  const items=name==='常用'?[...new Set([...recent,...groups[name]])]:groups[name];
  choices.classList.toggle('sj-kaomoji',name==='颜文字');
  choices.setAttribute('aria-label',name);
  choices.replaceChildren(...items.map((symbol,i)=>{
    const button=control(symbol);
    button.tabIndex=i===0?0:-1;
    button.setAttribute('aria-label','插入 '+symbol);
    button.onclick=()=>insertSymbol(symbol);
    return button;
  }));
  choices.scrollTop=0;
}
for(const key in groups){
  const tab=control(key);
  tab.onclick=()=>showGroup(key);
  tabs.append(tab);
}
toggle.onclick=()=>{
  if(!panel.hidden){closePicker();return}
  panel.hidden=false;
  toggle.setAttribute('aria-expanded','true');
  showGroup(selected);
  tabs.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
};
choices.addEventListener('keydown',e=>{
  const buttons=[...choices.children], i=buttons.indexOf(e.target);
  if(i<0)return;
  const cols=buttons.findIndex(b=>b.offsetTop!==buttons[0].offsetTop);
  const width=cols<0?buttons.length:cols;
  const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-width,ArrowDown:i+width,Home:0,End:buttons.length-1}[e.key];
  if(typeof next!=='number')return;
  e.preventDefault();
  if(next<0 && e.key==='ArrowUp'){tabs.querySelector('[aria-pressed="true"]').focus();return}
  const target=buttons[Math.max(0,Math.min(next,buttons.length-1))];
  for(const b of buttons)b.tabIndex=b===target?0:-1;
  target.focus();
});
tabs.addEventListener('keydown',e=>{
  const buttons=[...tabs.children],i=buttons.indexOf(e.target);
  if(e.key==='ArrowDown'){e.preventDefault();choices.querySelector('[tabindex="0"]').focus();return}
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const tab=buttons[(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length];
  tab.focus();tab.click();
});
picker.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !panel.hidden){e.preventDefault();closePicker();toggle.focus()}
});
function dismiss(e){if(!panel.hidden&&!picker.contains(e.target))closePicker()}
document.addEventListener('pointerdown',dismiss);
document.addEventListener('focusin',dismiss);

async function api(url,body,timeoutMs=14000) {
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),body?22000:timeoutMs);
  try {
    const local=sameOrigin && url.origin===endpoint.origin;
    const opt={credentials:'omit',mode:local?'same-origin':'cors',referrerPolicy:'strict-origin',signal:controller.signal,redirect:'error',cache:'no-store'};
    if(body)Object.assign(opt,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const response=await fetch(url,opt);
    const data=await response.json();
    if(!response.ok)throw Object.assign(new Error(),{messageForReader:data.error});
    return data;
  }finally{clearTimeout(timeout)}
}
const when=new Intl.DateTimeFormat('zh-CN',{
  year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false
});
const known=new Set();
function render(item,prepend=false){
  if(known.has(item.id))return;
  known.add(item.id);
  if(responding?.id===item.id)replyMode(item);
  const row=make('article','sj-message'), body=make('div');
  row.id='comment-'+item.id;
  const title=make('div','sj-author'),date=make('time','',when.format(item.created));
  date.dateTime=new Date(item.created).toISOString();
  title.append(make('strong','',item.nickname),date);
  const tags=[item.browser,item.region?'IP 属地 '+item.region:''].filter(Boolean);
  body.append(title);
  if(item.reply){
    const quote=make('blockquote','sj-quote');
    if(item.reply.nickname){
      quote.append(make('strong','','回复 @'+item.reply.nickname),make('span','',excerpt(item.reply.message)));
    }else quote.textContent='原评论已不可见';
    body.append(quote);
  }
  body.append(make('p','sj-text',item.message));
  const line=make('div','sj-meta'),reply=make('button','sj-reply','回复');
  reply.type='button';
  reply.setAttribute('aria-label','回复 '+item.nickname);
  reply.onclick=()=>address(item);
  if(tags.length)line.append(make('small','',tags.join(' · ')));
  line.append(reply);body.append(line);
  row.append(face(item.avatar),body);
  if(prepend)list.prepend(row);else list.append(row);
}

let before=0, retryRead=false, reading;
// Pick the working path with idempotent reads only. Never resend a POST.
async function readThread(cursor) {
  const routes=[preferred];
  if(secondary)routes.push(preferred===endpoint?secondary:endpoint);
  for(const route of routes){
    const url=new URL(route);
    if(cursor)url.searchParams.set('before',cursor);
    try{
      const page=await api(url,null,route===endpoint&&secondary?6500:14000);
      if(!Array.isArray(page.items)||typeof page.more!=='boolean')throw new Error('Invalid comment response');
      preferred=route;
      return page;
    }catch(error){
      if(error.messageForReader||route===routes[routes.length-1])throw error;
    }
  }
}
async function load() {
  if(more.disabled)return;
  more.disabled=true;
  retryRead=false;
  state.textContent='正在读取留言…';
  try {
    reading=readThread(before);
    const page=await reading;
    for(const item of page.items)render(item);
    if(page.items.length)before=page.items[page.items.length-1].id;
    state.textContent=known.size?'':'还没有留言。';
    more.hidden=!page.more;
    more.textContent='查看更多';
  }catch(err){
    retryRead=true;
    state.textContent=err.messageForReader||(err.name==='AbortError'?'读取留言超时，请重试。':'无法连接评论服务，请稍后重试。');
    more.textContent='重新加载';
    more.hidden=false;
  }finally{more.disabled=false;reading=null}
}
more.onclick=load;
window.addEventListener('online',()=>{if(retryRead)load()});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  closePicker();
  if(send.disabled)return;
  const data=Object.fromEntries(new FormData(form));
  if(!data.message.trim()){result.textContent='先写点内容吧。';draft.focus();return}
  saveDraft();
  openGallery(false);
  const parent=responding?.id;
  if(parent)data.replyTo=parent;
  send.disabled=shuffle.disabled=browse.disabled=cancelReply.disabled=true;
  result.textContent=parent?'正在回复…':'正在发表…';
  try{
    if(secondary && reading)await reading.catch(()=>{});
    const {item}=await api(preferred,{...data,avatar:seed});
    render(item,true);
    if(draft.value===data.message){draft.value='';replyMode(null);saveDraft();newFace()}
    state.textContent='';
    result.textContent=parent?'回复已发表。':'已发表。';
  }catch(err){
    result.textContent=err.messageForReader||'未收到发表确认，文字已保留。请先重新加载留言，确认后再试。';
    if(!err.messageForReader){more.hidden=false;more.textContent='重新加载';before=0;retryRead=true}
  }finally{send.disabled=shuffle.disabled=browse.disabled=cancelReply.disabled=false}
});
form.hidden=false;
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    io.disconnect();
    load();
  },{rootMargin:'230px 0px'});
  io.observe(area);
}else load();
})();

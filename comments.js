(() => {
'use strict';
const area=document.querySelector('.comments[data-api]');
if(!area)return;
const sameOrigin=area.dataset.api==='/api/comments';
const endpoint=sameOrigin ? new URL('/api/comments',location.origin) : new URL('/comments',area.dataset.api);
endpoint.searchParams.set('topic',area.dataset.topic);
const backupOrigin='https://shuijing-comments-edge.pages.dev';
const secondary=sameOrigin && area.dataset.secondary===backupOrigin ? new URL('/comments',backupOrigin) : null;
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
  '蒙奇·D·路飞','漩涡鸣人','灶门炭治郎','芙莉莲','阿尼亚·福杰','灶门祢豆子',
  '江户川柯南','立华奏','坂田银时','宫水三叶','三笠·阿克曼','L',
  '小狐狸','兔子','青蛙','小熊','花猫','熊猫','企鹅','猫头鹰'];
const faceIndex=n=>n>=portraitBase&&n<portraitBase+44?n-portraitBase:44+n%8;
function face(seed) {
  const index=faceIndex(seed);
  if(index<44){
    const special=index===16||index>=41;
    const grid=special?2:index>=32?3:4;
    const tile=index===16?0:index>=41?index-40:index>=32?index-32:index%16;
    const frame=make('span','sj-face sj-portrait'), img=make('img');
    img.alt=faceNames[index];
    img.decoding='async';
    img.loading='lazy';
    img.style.width=img.style.height=grid*100+'%';
    img.style.left=-(tile%grid)*100+'%';
    img.style.top=-Math.floor(tile/grid)*100+'%';
    img.onerror=()=>frame.replaceWith(face(index));
    img.src=special?area.dataset.special:index>=32?area.dataset.anime:
      index<16?area.dataset.portraits:area.dataset.extras;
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
const choicesForFace=faceNames.map((_,i)=>i<44?portraitBase+i:((randomInt()&0x3ffffff8)|(i-44)));
const styles=form.querySelector('.sj-styles');
const albums=['精选','动漫','人物','猫咪','动物'];
const albumOf=i=>i<4?0:i<16?2:i<20?0:i<32?3:i<44?1:4;
function showAlbum(id){
  Array.from(styles.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===id)));
  Array.from(gallery.children).forEach((button,i)=>button.hidden=albumOf(i)!==id);
  gallery.dataset.size=String(id>=1&&id<=3?12:8);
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
const composerHome=form.parentElement;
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
function replyMode(target,row=null){
  responding=target;
  banner.hidden=!target;
  targetName.textContent=target?'回复 @'+target.nickname:'';
  snippet.textContent=target?excerpt(target.message):'';
  send.textContent=target?'发表回复':'发表评论';
  // Move the same form (including its draft, picker and submit handler).
  if(row)row.after(form);
  else if(!target&&composerHome&&form.parentElement!==composerHome)composerHome.append(form);
}
function address(target){
  if(send.disabled)return;
  result.textContent='';
  replyMode(target,target&&records.get(target.id)?.row);saveDraft();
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
// Match the textarea's actual limit (including surrogate pairs), even after
// restoring a reply or inserting an emoji at the caret.
const count=make('small','sj-length');
picker.append(count);
function updateLength(){
  count.hidden=!draft.value || !(draft.maxLength>0);
  count.textContent=count.hidden?'':draft.value.length+' / '+draft.maxLength;
  count.classList.toggle('is-near',draft.maxLength-draft.value.length<=50);
}
draft.addEventListener('input',updateLength);
updateLength();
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

// Reading stays anonymous. Only the server can grant a commenter a role.
const login=area.querySelector('.sj-login'), authPanel=area.querySelector('.sj-owner-panel');
const undo=area.querySelector('.sj-undo'), identity=form.querySelector('.sj-identity');
const tip=form.querySelector('#sj-avatar-tip'), nick=form.elements.nickname;
const ownerKey='sj:owner:v1', sessionKey='sj:github:v1', records=new Map(), removed=new Set();
const canLogin=login && area.dataset.ownerAvatar && location.origin==='https://shuijing.win';
const trusted=url=>(url.origin==='https://shuijing.win'&&url.pathname==='/api/comments') ||
  (url.origin===backupOrigin&&url.pathname==='/comments');
const badge=()=>make('span','sj-badge','站主');
const myBadge=badge();
const defaultPlaceholder=nick.placeholder;
let token='', owner=false, guestName='', epoch=0, timer, undoTimer, changing=false;
function validAccount(id,handle){
  return Number.isSafeInteger(id)&&id>0&&typeof handle==='string'&&/^[a-z0-9][a-z0-9-]{0,38}$/i.test(handle);
}
function githubFace(id,fallback){
  const img=make('img','sj-face sj-github-face');
  img.alt='';img.decoding='async';img.loading='lazy';img.referrerPolicy='no-referrer';
  img.onerror=()=>img.replaceWith(face(fallback));
  img.src='https://avatars.githubusercontent.com/u/'+id+'?s=96&v=4';
  return img;
}
function githubLink(handle){
  const a=make('a','sj-github','@'+handle);
  a.href='https://github.com/'+handle;
  a.target='_blank';
  a.rel='noopener noreferrer';
  a.title='已通过 GitHub 登录 · 打开 @'+handle+' 的主页';
  a.setAttribute('aria-label',a.title);
  return a;
}
function ownerFace(){
  const img=make('img','sj-face sj-owner-face');
  img.alt='';img.src=area.dataset.ownerAvatar;
  return img;
}
function setSession(value,account={}){
  if(!canLogin)return;
  if(value&&account.owner!==true&&!(account.owner===false&&validAccount(account.githubId,account.login)))throw new Error();
  if(value&&!token)guestName=nick.value;
  if(token&&!value)nick.value=guestName;
  token=value;
  const active=Boolean(value);
  owner=active&&account.owner===true;
  login.textContent=active?'退出登录':'GitHub 登录';
  login.disabled=false;
  nick.readOnly=owner;
  nick.placeholder=active&&!owner?account.login:defaultPlaceholder;
  identity.classList.toggle('is-owner',owner);
  myBadge.hidden=!owner;
  tip.textContent=owner?'以站主身份发表':active?'将公开显示 GitHub 账号 @'+account.login:'点击头像随机更换';
  shuffle.disabled=browse.hidden=active;
  shuffle.setAttribute('aria-label',owner?'站主专属头像':active?'GitHub 头像':'随机换个头像');
  if(active){
    nick.value=owner?'shuijing':account.login.length<=20?account.login:'';
    openGallery(false);
    shuffle.replaceChildren(owner?ownerFace():githubFace(account.githubId,seed));
    shuffle.title=owner?'站主专属头像':'GitHub 头像';
  }else{
    selectFace(faceIndex(seed));
  }
  if(!owner){
    undo.hidden=true;
    clearTimeout(undoTimer);
  }
  for(const record of records.values())actionsFor(record);
}
function revokeLocal(current){
  try{
    for(const key of [sessionKey,ownerKey])if(localStorage.getItem(key)===current)localStorage.removeItem(key);
  }catch{}
  if(current===token)setSession('');
}
function githubRequest(action,body={},session=''){
  const url=new URL(preferred);
  if(!trusted(url))throw new Error();
  url.searchParams.set('github',action);
  return api(url,body,{session});
}
function stopLogin(){
  ++epoch;
  clearTimeout(timer);
  if(!changing)send.disabled=false;
  authPanel.hidden=true;
  authPanel.replaceChildren();
  login.disabled=false;
}
async function signIn(){
  const run=++epoch;
  login.disabled=send.disabled=true;
  const cancel=control('取消');
  cancel.onclick=stopLogin;
  authPanel.hidden=false;
  authPanel.replaceChildren(make('p','','正在获取 GitHub 设备码…'),cancel);
  result.textContent='';
  const fail=e=>{
    if(epoch!==run)return;
    stopLogin();
    result.textContent=e.messageForReader||'GitHub 登录暂时不可用，你仍可匿名评论。';
  };
  try{
    if(secondary && reading)await reading.ready.catch(()=>{});
    if(epoch!==run)return;
    const data=await githubRequest('start');
    if(epoch!==run)return;
    if(!data.userCode||!data.challenge||!(data.interval>0&&data.expiresIn>0))throw new Error();
    const link=make('a','','前往 GitHub 授权 ↗');
    link.href='https://github.com/login/device';
    link.target='_blank';
    link.rel='noopener noreferrer';
    const copy=control('复制设备码','sj-copy');
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(data.userCode);copy.textContent='已复制'}
      catch{copy.textContent='请手动复制'}
    };
    authPanel.replaceChildren(make('p','','在 GitHub 输入本次设备码，授权后回到此页即可。请勿分享设备码。'),
      make('code','',data.userCode),copy,link,cancel,
      make('small','','仅验证公开身份。发表后会显示 GitHub 账号和头像，也可以取消并匿名评论。'));
    const until=Date.now()+1000*data.expiresIn;
    let delay=data.interval;
    const schedule=()=>{timer=setTimeout(poll,Math.max(5,delay)*1000+500)};
    async function poll(){
      if(run!==epoch)return;
      if(Date.now()>=until)return fail({messageForReader:'设备码已过期，请重新登录。'});
      try{
        const answer=await githubRequest('poll',{challenge:data.challenge});
        if(epoch!==run){
          if(answer.token)githubRequest('logout',{},answer.token).catch(()=>{});
          return;
        }
        if(answer.pending){delay=answer.interval||delay;schedule();return}
        if(!/^[a-f0-9]{64}$/.test(answer.token||''))throw new Error();
        setSession(answer.token,answer);
        stopLogin();
        try{localStorage.setItem(sessionKey,answer.token);localStorage.removeItem(ownerKey)}catch{}
        result.textContent=owner?'已验证站主身份。':'已登录 GitHub @'+answer.login+'，可修改显示昵称。';
      }catch(e){fail(e)}
    }
    schedule();
  }catch(e){fail(e)}
}
async function restoreSession(saved){
  if(!/^[a-f0-9]{64}$/.test(saved||''))return;
  const run=++epoch;
  login.disabled=true;
  login.textContent='正在登录…';
  send.disabled=true;
  try{
    if(secondary && reading)await reading.ready.catch(()=>{});
    const answer=await githubRequest('status',{},saved);
    if(epoch===run)setSession(saved,answer);
  }catch(e){
    if(epoch!==run)return;
    if(e.status===401)revokeLocal(saved);
    result.textContent=e.status===401?'登录已过期，请重新登录或匿名评论。':'暂时无法验证登录状态，当前为匿名访客。';
  }finally{
    if(epoch===run){
      send.disabled=login.disabled=false;
      if(!token)login.textContent='GitHub 登录';
    }
  }
}
if(canLogin){
  myBadge.hidden=true;
  nick.after(myBadge);
  login.hidden=false;
  login.textContent='GitHub 登录';
  login.onclick=async()=>{
    if(send.disabled||changing)return;
    if(!token)return signIn();
    const current=token;
    stopLogin();
    revokeLocal(current);
    login.disabled=true;
    try{
      await githubRequest('logout',{},current);
      result.textContent='已退出登录，可继续匿名评论。';
    }catch(e){
      result.textContent=e.status===401?'已退出登录。':'已在本机退出，服务器未确认注销。';
    }finally{login.disabled=false}
  };
  window.addEventListener('storage',e=>{
    if(token && (e.key===sessionKey||e.key===ownerKey||e.key===null) &&
       (e.key===null||e.oldValue===token||e.newValue&&e.newValue!==token))setSession('');
  });
}
function actionsFor(record,confirming=false){
  const {actions,reply,permalink}=record;
  actions.replaceChildren(permalink,reply);
  if(!owner)return;
  const remove=control(confirming?'确认删除':'删除','sj-delete');
  remove.onclick=()=>{if(!changing && !send.disabled && owner){
    if(confirming)moderate(record,'delete',remove);
    else actionsFor(record,true);
  }};
  actions.append(remove);
  if(confirming){
    const cancel=control('取消','sj-cancel');
    cancel.onclick=()=>{if(!changing)actionsFor(record)};
    actions.append(cancel);
  }
}
function quoteFor({quote,item}){
  if(!quote)return;
  const ref=item.reply;
  quote.hidden=records.has(ref.id)&&!removed.has(ref.id);
  if(quote.hidden){quote.replaceChildren();return}
  if(!ref.nickname||removed.has(ref.id)){
    quote.replaceChildren(make('span','','原评论已不可见'));
    return;
  }
  quote.replaceChildren(make('strong','','回复 @'+ref.nickname),make('span','',excerpt(ref.message)));
  if(ref.isOwner===true)quote.prepend(badge());
}
async function moderate(record,action,button){
  if(!owner||changing||send.disabled)return;
  const id=record.item.id, current=token;
  const url=new URL(preferred);
  if(!trusted(url))return;
  url.searchParams.set('moderate',action);
  const deleting=action==='delete';
  changing=button.disabled=send.disabled=login.disabled=true;
  button.textContent=deleting?'正在删除…':'正在恢复…';
  try{
    const answer=await api(url,{id},{session:current});
    if(!answer.ok)throw new Error();
    if(deleting)removed.add(id);else removed.delete(id);
    record.row.hidden=deleting;
    if(deleting && responding?.id===id){replyMode(null);saveDraft()}
    for(const other of records.values())if(other.item.reply?.id===id)quoteFor(other);
    if(!more.disabled)state.textContent=known.size>removed.size||!more.hidden?'':'还没有留言。';
    clearTimeout(undoTimer);
    undo.hidden=!deleting||!owner;
    if(deleting){
      const restore=control('撤销删除');
      restore.onclick=()=>moderate(record,'restore',restore);
      undo.replaceChildren(make('span','','评论已删除，15 秒内可撤销。'),restore);
      undoTimer=setTimeout(()=>{undo.hidden=true},15000);
    }
    result.textContent=deleting?'':'评论已恢复。';
  }catch(e){
    if(e.status===401)revokeLocal(current);
    result.textContent=e.messageForReader||'未收到操作确认，请刷新页面核对。';
    if(!deleting){button.disabled=false;button.textContent='撤销删除'}
  }finally{
    changing=send.disabled=login.disabled=false;
    actionsFor(record);
  }
}

async function api(url,body,{session='',controller=new AbortController(),timeoutMs=body?22000:14000}={}) {
  const timeout=setTimeout(()=>controller.abort(),timeoutMs);
  try {
    const local=sameOrigin && url.origin===endpoint.origin;
    const opt={credentials:'omit',mode:local?'same-origin':'cors',referrerPolicy:'strict-origin',signal:controller.signal,redirect:'error',cache:'no-store'};
    if(body)Object.assign(opt,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(session){
      if(!body||!trusted(url))throw new Error();
      opt.headers.Authorization='Bearer '+session;
    }
    const response=await fetch(url,opt);
    const data=await response.json();
    if(!response.ok)throw Object.assign(new Error(),{messageForReader:data.error,status:response.status});
    return data;
  }finally{clearTimeout(timeout)}
}
// Match only the short browser labels the Worker publishes. SVG artwork is local.
const disc=(x,y,r)=>'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z';
const browserMarks=new Map([
  ['Chrome',[
    ['#e94235','M2.47 6.5A11 11 0 0 1 22 7.4H12L8 14.3Z'],
    ['#fbbc04','M22 7.4A11 11 0 0 1 12 23L16 9.7 12 7.4Z'],
    ['#30a753','M12 23A11 11 0 0 1 2.47 6.5L8 14.3 16 14.3Z'],
    ['white',disc(12,12,5)],['#2781ee',disc(12,12,3.8)]
  ]],
  ['Edge',[
    ['#147cd9','M1 12C1 5 6 1 12 1L12 7C5 8 8 19 21.8 16.7A11 11 0 0 1 1 12Z'],
    ['#1557af','M4 17C4 12 7 9 10 9C6 15 16 18.5 21.8 16.7C19 22 6 24 4 17Z'],
    ['#1cc495','M1 12C1 5 6 1 12 1C19 1 23 6 23 11C23 16 15 16 13 13C16 13 17 8 12 8C6 6 3 10 1 12Z'],
    ['#18b4e4','M1 12C2 4 14 2 15.6 10C12 6 4 10 3.8 19A11 11 0 0 1 1 12Z']
  ]],
  ['微信',[
    ['#08bf61',disc(12,12,11)],
    ['white','M6 14Q1 11 5 7Q8 4 13 6Q15 7 15.4 9C10 9 8.5 12 9 14.8L7.6 14.6 5.3 16Z'],
    ['white','M17.3 18.2C10 20 7.5 12 13 10.5C19 8.3 23.5 14 19 17.3L19.6 19.5Z'],
    ['#08ac55',disc(7.4,9.1,1)+disc(11.6,9.1,1)+disc(13.3,13.4,.9)+disc(17.3,13.4,.9)]
  ]],
  ['Safari',[
    ['#189ef3',disc(12,12,11)],
    ['#1874e8','M1 12A11 11 0 0 0 23 12Z'],
    ['white','M11.3 2H12.7V5H11.3ZM11.3 19H12.7V22H11.3ZM2 11.3H5V12.7H2ZM19 11.3H22V12.7H19ZM5 5L7.5 6.4L6.4 7.5ZM19 19L16.5 17.6L17.6 16.5ZM4.7 19.3L10 10L14 14Z'],
    ['#ff393b','M19.3 4.7L10 10L14 14Z']
  ]],
  ['QQ 浏览器',[
    ['#138bff',disc(11.5,11.5,10.5)],
    ['#1257df','M1 11A10.5 10.5 0 0 0 21 16L8 16Q3 13 1 11Z'],
    ['white',disc(11.5,11.5,6.2)],
    ['#22ccff','M11 13Q21 11 23 22Q19 18 15 17Z']
  ]],
  ['Opera',[
    ['#f52a4e','M12 1C26 1 26 23 12 23S-2 1 12 1M12 4C5 4 5 20 12 20S19 4 12 4'],
    ['#c60034','M12 1C26 1 26 23 12 23C21 21 21 3 12 1Z']
  ]],
  ['Firefox',[
    ['#ff6718','M2 7L5 8Q8 4 12 7L8 10Q15 18 18 11L14 1C29 9 23 23 12 23C3 23-1 14 2 7Z'],
    ['#6740de',disc(12,13,6.8)],
    ['#ff3357','M4 4L6 7Q8 5 11 6L9 8L12 9.5L10 11C7 10 5 14 9 15Q12 16 14 14Q15 18 10 19Q17 21 19 15C20 22 9 25 4 19Q-1 14 4 4Z'],
    ['#ffb22b','M2 11C1 18 10 25 17 17C21 13 12 11 14 1Q16 5 19 7C26 14 21 22 12 23Q1 23 2 11Z']
  ]],
  ['Samsung Internet',[
    ['#825bee',disc(12,12,11)],
    ['#5849dc','M1 12A11 11 0 0 0 23 12Z'],
    ['white',disc(12,12,5)],
    ['#6546de','M6 13Q12 12 18 9L18 11Q11 15 6 15Z'],
    ['white','M6 12C-4 20 27 6 16 8C30 3 14 17 4 17Q0 16 6 12Z']
  ]]
]);
function browserLabel(label){
  if(typeof label!=='string')return;
  const layers=browserMarks.get(label.replace(/ [0-9]{1,4}$/,''));
  if(!layers)return;
  const ns='http://www.w3.org/2000/svg', icon=document.createElementNS(ns,'svg');
  icon.setAttribute('viewBox','0 0 24 24');
  icon.setAttribute('width','15');icon.setAttribute('height','15');
  icon.setAttribute('aria-hidden','true');icon.setAttribute('focusable','false');
  for(const [color,d] of layers){
    const path=document.createElementNS(ns,'path');
    path.setAttribute('fill',color);path.setAttribute('d',d);icon.append(path);
  }
  const tag=make('span','sj-browser');
  tag.append(icon,label);
  return tag;
}
const when=new Intl.DateTimeFormat('zh-CN',{
  year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false
});
const known=new Set();
const replies=new Map();
function linkFor(item,body){
  const link=make('a','sj-permalink'), feedback=make('span','sj-copy-status');
  // Exclude URL parameters (e.g. tracking codes) from the shared address.
  link.href=location.origin+location.pathname+'#comment-'+item.id;
  link.title='复制评论链接';
  link.setAttribute('aria-label','复制 '+item.nickname+' 的评论链接');
  feedback.setAttribute('role','status');
  link.append(feedback);
  let hide, manual;
  link.onclick=async event=>{
    if(event&&(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button>0))return;
    event?.preventDefault();
    clearTimeout(hide);
    try{
      await navigator.clipboard.writeText(link.href);
      feedback.textContent='已复制';
      hide=setTimeout(()=>{feedback.textContent=''},1800);
    }catch{
      if(!manual){
        manual=make('input','sj-manual-link');
        manual.readOnly=true;
        manual.value=link.href;
        manual.setAttribute('aria-label','请手动复制此评论链接');
        manual.onblur=()=>{manual.hidden=true};
        manual.onkeydown=e=>{if(e.key==='Escape')link.focus()};
        body.append(manual);
      }
      manual.hidden=false;
      manual.focus({preventScroll:true});
      manual.select();
    }
  };
  return link;
}
function showReplies(parent){
  const group=replies.get(parent.item.id);
  if(!group)return;
  // IDs are monotonically increasing. A reply may arrive on an earlier page.
  group.sort((a,b)=>a.item.id-b.item.id);
  for(const child of group)quoteFor(child);
  parent.children.replaceChildren(...group.map(child=>child.branch));
}
function render(item,prepend=false){
  if(known.has(item.id))return;
  known.add(item.id);
  const branch=make('div','sj-branch');
  branch.dataset.commentId=String(item.id);
  const row=make('article','sj-message'), body=make('div'), children=make('div','sj-children');
  branch.append(row,children);
  row.id='comment-'+item.id;
  const title=make('div','sj-author'),date=make('time','',when.format(item.created));
  date.dateTime=new Date(item.created).toISOString();
  title.append(make('strong','',item.nickname));
  const verified=item.isOwner!==true&&validAccount(item.githubId,item.githubLogin);
  if(item.isOwner===true)title.append(badge());
  else if(verified)title.append(githubLink(item.githubLogin));
  title.append(date);
  body.append(title);
  const quote=item.reply?make('blockquote','sj-quote'):null;
  if(quote)body.append(quote);
  body.append(make('p','sj-text',item.message));
  const line=make('div','sj-meta'),reply=make('button','sj-reply','回复');
  reply.type='button';
  reply.setAttribute('aria-label','回复 '+item.nickname);
  reply.onclick=()=>address(item);
  const browser=browserLabel(item.browser);
  if(browser||item.region){
    const meta=make('small');
    if(browser)meta.append(browser);
    if(item.region)meta.append((browser?' · ':'')+'IP 属地 '+item.region);
    line.append(meta);
  }
  const actions=make('div','sj-actions');
  const record={actions,reply,quote,row,item,children,branch,permalink:linkFor(item,body)};
  records.set(item.id,record);
  quoteFor(record);
  actionsFor(record);
  line.append(actions);body.append(line);
  row.append(item.isOwner===true?ownerFace():verified?githubFace(item.githubId,item.avatar):face(item.avatar),body);
  const parentId=item.reply?.id;
  if(Number.isSafeInteger(parentId)&&parentId>0&&parentId<item.id){
    if(!replies.has(parentId))replies.set(parentId,[]);
    replies.get(parentId).push(record);
  }
  const parent=parentId<item.id&&records.get(parentId);
  if(parent)showReplies(parent);
  else if(prepend)list.prepend(branch);
  else {
    // A directly linked older thread may already be below the current page.
    let i=list.children.length;
    while(i && Number(list.children[i-1].dataset.commentId)<item.id)i--;
    list.insertBefore(branch,list.children[i]||null);
  }
  showReplies(record);
  if(responding?.id===item.id)replyMode(item,row);
}

let before=0, retryRead=false, reading;
let loaded=false, pendingId=0, lookup, marked, io;
const linkNotice=make('div','sj-link-notice');
linkNotice.setAttribute('role','status');
list.parentElement.insertBefore(linkNotice,list);
function resetLink(){
  pendingId=0;
  lookup?.stop();
  lookup=null;
  marked?.classList.toggle('sj-linked',false);
  marked=null;
  linkNotice.replaceChildren();
}
function followLink(){
  resetLink();
  const id=Number(/^#comment-([1-9]\d{0,15})$/.exec(location.hash)?.[1]);
  if(!Number.isSafeInteger(id+1))return;
  pendingId=id;
  io?.disconnect();
  if(!loaded){
    linkNotice.textContent='正在定位评论…';
    linkNotice.scrollIntoView({block:'center'});
    load();
  }else locateComment();
}
async function locateComment(){
  const id=pendingId;
  if(!id||lookup)return;
  // ID cursors allow one targeted GET, without walking every intervening page
  // or moving the ordinary "查看更多" cursor past entries the reader hasn't seen.
  if(!records.has(id)&&before>id&&!more.hidden){
    linkNotice.textContent='正在定位评论…';
    const request=lookup=readThread(id+1);
    try{
      const {page}=await request.ready;
      if(lookup!==request)return;
      const items=new Map([...page.items,...(page.parents||[])].map(item=>[item.id,item]));
      const chain=[];
      let current=items.get(id);
      while(current&&!records.has(current.id)){
        chain.push(current);
        current=current.reply?.id<current.id?items.get(current.reply.id):null;
      }
      for(const item of chain.reverse())render(item);
    }catch{
      if(lookup!==request)return;
      lookup=null;
      const retry=control('重试','sj-retry-link');
      retry.onclick=followLink;
      linkNotice.replaceChildren('暂时无法定位这条评论。',retry);
      linkNotice.scrollIntoView({block:'center'});
      return;
    }
    lookup=null;
  }
  pendingId=0;
  const row=records.get(id)?.row;
  if(!row||row.hidden){
    linkNotice.textContent='没找到这条评论，可能已被删除。';
    linkNotice.scrollIntoView({block:'center'});
    return;
  }
  linkNotice.replaceChildren();
  marked=row;
  row.classList.toggle('sj-linked',true);
  row.tabIndex=-1;
  row.focus({preventScroll:true});
  row.scrollIntoView({block:row.offsetHeight>window.innerHeight*.7?'start':'center',behavior:'instant'});
}
// Race only anonymous GETs. Fast connections make just one request.
function readThread(cursor) {
  const pending=new Set();
  let alternate=secondary && (preferred===endpoint?secondary:endpoint), delay;
  function stop(){
    alternate=null;
    clearTimeout(delay);
    for(const controller of pending)controller.abort();
  }
  const ready=new Promise((resolve,reject)=>{
    function startAlternate(){
      if(!alternate)return;
      const route=alternate;
      alternate=null;
      clearTimeout(delay);
      read(route);
    }
    async function read(route){
      const controller=new AbortController();
      pending.add(controller);
      try{
        const url=new URL(route);
        if(cursor)url.searchParams.set('before',cursor);
        const page=await api(url,null,{controller});
        if(!Array.isArray(page.items)||typeof page.more!=='boolean'||
           (page.parents!=null&&!Array.isArray(page.parents)))throw new Error('Invalid comment response');
        resolve({route,page});
      }catch(error){
        // A rejected topic, invalid cursor or rate limit applies on both routes.
        if(error.status>=400&&error.status<500)reject(error);
        else if(alternate)startAlternate();
        else if(pending.size===1)reject(error);
      }finally{pending.delete(controller)}
    }
    if(alternate)delay=setTimeout(startAlternate,1500);
    read(preferred);
  }).finally(stop);
  return {ready,stop};
}
function cancelRead(){
  if(!reading)return;
  reading.stop();
  reading=null;
  more.disabled=false;
}
async function load() {
  if(more.disabled)return;
  more.disabled=true;
  retryRead=false;
  state.textContent='正在读取留言…';
  const current=reading=readThread(before);
  try {
    const {page,route}=await current.ready;
    if(current!==reading)return;
    preferred=route;
    for(const item of page.items)render(item);
    for(const item of page.parents||[])render(item);
    if(page.items.length)before=page.items[page.items.length-1].id;
    state.textContent=known.size?'':'还没有留言。';
    more.hidden=!page.more;
    more.textContent='查看更多';
    loaded=true;
    if(pendingId)locateComment();
  }catch(err){
    if(current!==reading)return;
    if(pendingId)linkNotice.replaceChildren();
    retryRead=true;
    state.textContent=err.messageForReader||(err.name==='AbortError'?'读取留言超时，请重试。':'无法连接评论服务，请稍后重试。');
    more.textContent='重新加载';
    more.hidden=false;
  }finally{if(current===reading){more.disabled=false;reading=null}}
}
more.onclick=load;
window.addEventListener('online',()=>{if(retryRead)load()});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  closePicker();
  if(send.disabled)return;
  const session=token;
  const data=Object.fromEntries(new FormData(form));
  if(!data.message.trim()){result.textContent='先写点内容吧。';draft.focus();return}
  saveDraft();
  openGallery(false);
  const parent=responding?.id;
  if(parent)data.replyTo=parent;
  send.disabled=shuffle.disabled=browse.disabled=cancelReply.disabled=true;
  result.textContent=parent?'正在回复…':'正在发表…';
  try{
    if(secondary && reading)await reading.ready.catch(()=>{});
    if(token!==session)throw Object.assign(new Error(),{messageForReader:'身份已变化，请确认后重新发表。'});
    const {item}=await api(preferred,{...data,avatar:seed},{session,timeoutMs:45000});
    render(item,true);
    if(draft.value===data.message){draft.value='';updateLength();replyMode(null);saveDraft();if(!token)newFace()}
    state.textContent='';
    result.textContent=parent?'回复已发表。':'已发表。';
    // A page requested before this write may still be in flight.
    if(reading){cancelRead();load()}
    if(parent)records.get(item.id)?.row.scrollIntoView?.({block:'nearest'});
  }catch(err){
    if(err.status===401&&session)revokeLocal(session);
    result.textContent=err.messageForReader||'未收到发表确认，文字已保留。请先重新加载留言，确认后再试。';
    if(!err.messageForReader){
      cancelRead();
      state.textContent='';
      more.hidden=false;more.textContent='重新加载';before=0;retryRead=true;
    }
  }finally{send.disabled=browse.disabled=cancelReply.disabled=false;shuffle.disabled=Boolean(token)}
});
form.hidden=false;
window.addEventListener('hashchange',followLink);
// Avoid a late jump if the reader has started typing or scrolling elsewhere.
function releaseLink(){if(pendingId)resetLink()}
form.addEventListener('focusin',releaseLink);
window.addEventListener('wheel',releaseLink,{passive:true});
window.addEventListener('touchmove',releaseLink,{passive:true});
if('IntersectionObserver' in window){
  io=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    io.disconnect();
    if(!loaded)load();
  },{rootMargin:'230px 0px'});
  io.observe(area);
}else load();
if(!area.dataset.skipJump||area.dataset.skipJump!==location.hash)followLink();
if(canLogin){
  try{restoreSession(localStorage.getItem(sessionKey)||localStorage.getItem(ownerKey))}catch{}
}
})();

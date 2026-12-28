// All resources and the initial checkpoints are sealed before publishing.
// D1 holds only encrypted checkpoints and short-lived wrapped session keys.
import { loginPage, bundle, collection } from './study-assets.mjs';
import { tutor } from './tutor.mjs';
import { inkUI } from './ink-ui.mjs';
import { tutorUI } from './tutor-ui.mjs';
import { docs } from './study-docs.mjs';
const kinds = ['ai','vocab','sense','ai-notes','micro-notes','papers','learn','history-guide'];
const enc = new TextEncoder(), dec = new TextDecoder(), ttl = 30*86400;
const cookieName='__Secure-sj-study';
const base = {
  'Cache-Control':'private, no-store, max-age=0', 'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer',
  'X-Frame-Options':'DENY','Cross-Origin-Resource-Policy':'same-origin',
  'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; font-src data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()'
};
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{...base,...extra}});
const fail=(status)=>json({error:status},status);
const redirect=()=>new Response(null,{status:303,headers:{...base,Location:'/study/'}});
const htmlHeaders={...base,'Content-Type':'text/html; charset=utf-8'};
const cookie=(value,age)=>({'Set-Cookie':cookieName+'='+value+'; Max-Age='+age+'; Path=/study/; Secure; HttpOnly; SameSite=Lax'});
const random=(n)=>crypto.getRandomValues(new Uint8Array(n));
function b64(b){
  let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
  return btoa(s)
}
function bytes(s){
  const v=atob(s),b=new Uint8Array(v.length);
  for(let i=0;i<v.length;i++)b[i]=v.charCodeAt(i);
  return b
}
const digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const aes=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt','encrypt']);
const purpose=name=>enc.encode('shuijing/study/'+collection+'/'+name);
async function seal(key,name,data) {
  const iv=random(12);
  const raw=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:purpose(name)},key,data);
  return b64(iv)+b64(new Uint8Array(raw))
}
async function open(key,name,box) {
  const iv=bytes(box.slice(0,16)),cipher=bytes(box.slice(16));
  return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:purpose(name)},key,cipher))
}
const initialized=new WeakSet();
async function tables(db) {
  if(initialized.has(db))return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS study_tutor_keys (sid TEXT PRIMARY KEY, secret TEXT NOT NULL, expires INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS study_sessions (sid TEXT PRIMARY KEY, wrapped TEXT NOT NULL, expires INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS study_pages (item TEXT PRIMARY KEY, revision INTEGER NOT NULL, data TEXT NOT NULL, previous TEXT, updated INTEGER NOT NULL)')
  ]);
  initialized.add(db);
}
async function getSession(req,db) {
  const token=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)__Secure-sj-study=([a-f0-9]{64})(?:;|$)/)?.[1];
  if(!token)return null;
  await tables(db);
  const sid=b64(await digest('sid:'+token));
  const row=await db.prepare('SELECT wrapped,expires FROM study_sessions WHERE sid=? AND expires>?').bind(sid,Date.now()).first();
  if(!row)return null;
  try{
    const wrap=await aes(await digest('wrap:'+token));
    return {sid,expires:row.expires,tutorKey:()=>digest('study-tutor:'+token).then(aes),key:await aes(await open(wrap,'session',row.wrapped))};
  }catch{return null}
}
async function read(req,max) {
  if(!req.body||Number(req.headers.get('Content-Length'))>max)return null;
  const stream=req.body.getReader(),parts=[];let size=0;
  for(;;){
    const {done,value}=await stream.read();if(done)break;
    if((size+=value.length)>max){await stream.cancel();return null}
    parts.push(value);
  }
  try{return JSON.parse(await new Blob(parts).text())}catch{return null}
}
async function login(req,env) {
  const ip=req.headers.get('CF-Connecting-IP')||'unknown';
  if(!(await env.STUDY_LOGIN_LIMIT.limit({key:ip})).success)return fail(429);
  const data=await read(req,1024);
  const password=typeof data?.password==='string'?data.password.trim():'';
  if(!/^[a-zA-Z0-9]{24}$/.test(password))return fail(401);
  // The access code is a machine-generated high-entropy secret, never a human-chosen password.
  const material=await crypto.subtle.importKey('raw',enc.encode(password),'HKDF',false,['deriveBits']);
  const master=new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:bytes(bundle.salt),info:purpose('master')},material,256));
  const key=await aes(master);
  try{await open(key,'check',bundle.check)}catch{return fail(401)}
  const token=Array.from(random(32),n=>n.toString(16).padStart(2,'0')).join('');
  const sid=b64(await digest('sid:'+token)),wrap=await aes(await digest('wrap:'+token));
  const wrapped=await seal(wrap,'session',master),now=Date.now(),db=env.DB;
  await tables(db);
  await db.batch([
    db.prepare('DELETE FROM study_tutor_keys WHERE expires<=?').bind(now),
    db.prepare('DELETE FROM study_sessions WHERE expires<=?').bind(now),
    db.prepare('INSERT INTO study_sessions (sid,wrapped,expires) VALUES (?,?,?)').bind(sid,wrapped,now+ttl*1000)
  ]);
  return json({ok:true},200,cookie(token,ttl))
}
function valid(item,p) {
  if(!p||typeof p!=='object'||Array.isArray(p))return false;
  if(item==='ai'){
    const ix=n=>Number.isInteger(n)&&n>=0&&n<634;
    const arr=a=>Array.isArray(a)&&a.length===634&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=31);
    const list=a=>Array.isArray(a)&&a.length<=634&&a.every(ix)&&new Set(a).size===a.length;
    const f=p.favorites;
    return p.version==='ai-course-9ch.v1'&&arr(p.a)&&arr(p.d)&&p.a.some(Boolean)
      &&Number.isInteger(p.c)&&p.c>0&&p.c<=9&&Array.isArray(p.p)&&p.p.length===10&&p.p.slice(1).every(ix)
      &&list(p.review)&&Number.isInteger(p.idx)&&p.idx>=0&&p.idx<Math.max(1,p.review.length)
      &&typeof p.retry==='boolean'&&Number.isSafeInteger(p.time)&&f&&list(f.ids)
      &&(f.at===-1||f.ids.includes(f.at))&&typeof f.retry==='boolean';
  }
  if(item==='sense'||item==='vocab'){
    return p.kind===(item==='sense'?'s':'v')&&Number.isSafeInteger(p.n)&&p.n>=0&&p.stats&&typeof p.stats==='object'&&!Array.isArray(p.stats);
  }
  if(item==='learn')return p.version===1&&Number.isSafeInteger(p.unit)&&p.unit>=1&&p.unit<=6&&['both','en','zh'].includes(p.mode)&&Number.isSafeInteger(p.at)&&p.at>=0&&p.at<100;
  if(item==='papers'){
    const id=s=>typeof s==='string'&&/^[a-z0-9-]{1,64}$/.test(s);
    return p.version===1&&p.positions&&typeof p.positions==='object'&&!Array.isArray(p.positions)&&
      (p.last===''||id(p.last))&&Object.entries(p.positions).every(([k,v])=>id(k)&&Number.isSafeInteger(v)&&v>=1&&v<10000);
  }
  return p.version===1&&Number.isFinite(p.pct)&&p.pct>=0&&p.pct<=100;
}
async function loadState(db,key,item) {
  const name=collection+':'+item;
  const row=await db.prepare('SELECT revision,data FROM study_pages WHERE item=?').bind(name).first();
  const rev=row?.revision??0;
  const payload=row?.data??bundle['seed-'+item];
  const progress=payload?JSON.parse(dec.decode(await open(key,'state:'+item+':'+rev,payload))):null;
  return {rev,progress}
}
async function saveState(req,db,key,item) {
  const next=await read(req,item==='ai'||item.endsWith('notes')?32768:524288);
  if(!Number.isSafeInteger(next?.rev)||next.rev<0||!valid(item,next.progress))return fail(422);
  const old=await loadState(db,key,item);
  if(old.rev!==next.rev)return fail(409);
  if(item==='ai'&&old.progress.a.some((v,i)=>v&&!next.progress.a[i]))return fail(409);
  const name=collection+':'+item,rev=next.rev+1;
  const box=await seal(key,'state:'+item+':'+rev,enc.encode(JSON.stringify(next.progress)));
  const updated=next.rev===0?
    await db.prepare('INSERT INTO study_pages (item,revision,data,updated) VALUES (?,1,?,?) ON CONFLICT(item) DO NOTHING RETURNING revision').bind(name,box,Date.now()).first():
    await db.prepare('UPDATE study_pages SET revision=revision+1,previous=data,data=?,updated=? WHERE item=? AND revision=? RETURNING revision').bind(box,Date.now(),name,next.rev).first();
  return updated?json({rev:updated.revision}):fail(409)
}
async function summary(db,key) {
  const rows=await Promise.all(kinds.map(async item=>[item,(await loadState(db,key,item)).progress]));
  const states=Object.fromEntries(rows),ai=states.ai;
  const correct=JSON.parse(dec.decode(await open(key,'grading',bundle.grading)));
  const info={ai:{total:ai.a.length,done:ai.a.filter(Boolean).length,wrong:ai.a.filter((v,i)=>v&&v!==correct[i]).length,stars:ai.favorites.ids.length}};
  for(const item of ['vocab','sense']){
    const data=states[item];
    info[item]={total:item==='vocab'?102:124,done:Object.values(data?.stats||{}).filter(v=>v?.tries>0).length,attempts:data?.n||0};
  }
  for(const item of ['ai-notes','micro-notes'])info[item]={pct:states[item]?.pct||0};
  return json(info)
}
async function resource(req,key,item) {
  const compressed=await open(key,'page:'+item,bundle[item]);
  const stream=new Response(compressed).body.pipeThrough(new DecompressionStream('gzip'));
  const h=item==='courses'?{...htmlHeaders,'Content-Security-Policy':base['Content-Security-Policy']+'; frame-src https://player.bilibili.com'}:htmlHeaders;
  let page=await new Response(stream).text();
  if(item==='courses')page=page.replace("default-src 'none'; style-src","default-src 'none'; connect-src 'self'; style-src");
  const allowMath=t=>t.replace("script-src 'unsafe-inline';","script-src 'unsafe-inline' https://shuijing.win/study-media/mathjax-3.2.2-tex-svg.js;");
  page=page.replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/i,t=>allowMath(t).replace(/img-src [^;]+;/,"img-src 'self' data: blob:;").replace("default-src 'none';","default-src 'none'; media-src blob:;"));
  const at=page.toLowerCase().lastIndexOf('</body>');
  if(at>=0)page=page.slice(0,at)+inkUI+tutorUI+page.slice(at);
  return new Response(page,{headers:{...h,'Content-Security-Policy':allowMath(h['Content-Security-Policy'])+"; media-src blob:",'Permissions-Policy':'camera=(), microphone=(self), display-capture=(self), geolocation=()'}})
}
async function pageImage(key,id,page) {
  const media=JSON.parse(dec.decode(await open(key,'media',bundle.media)));
  const entry=Object.hasOwn(media,id)&&media[id][page-1];
  if(!entry)return fail(404);
  const [pack,offset,size]=entry;
  for(const source of ['https://shuijing.win/study-media/','https://raw.githubusercontent.com/RongyaoLee/blog/main/study-media/']){
    const abort=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),7000);
    try{
      // The pinned Workers runtime supports manual redirects. Only accept complete, direct responses.
      const response=await fetch(source+pack+'.bin',{redirect:'manual',signal:abort.signal,cf:{cacheEverything:true,cacheTtl:86400}});
      if(response.status!==200||Number(response.headers.get('content-length'))>3000000){
        await response.body?.cancel();continue;
      }
      const buffer=await response.arrayBuffer();
      if(buffer.byteLength<offset+size)continue;
      const raw=new Uint8Array(buffer,offset,size);
      const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.subarray(0,12),additionalData:purpose('paper:'+id+':'+page)},key,raw.subarray(12));
      return new Response(data,{headers:{...base,'Content-Type':'image/webp'}});
    }catch{
      // Try the mirror on network, truncation or authentication failures.
    }finally{clearTimeout(timeout)}
  }
  return fail(503);
}
async function documentReply(key,id,format){
  if(!Object.hasOwn(docs,id)||!Object.hasOwn(docs[id],format))return fail(404);
  const name=id+'.'+format;
  let compressed;
  if(format==='zip'){
    const pack=docs.all.zip;
    for(const from of ['https://shuijing.win/study-media/','https://raw.githubusercontent.com/RongyaoLee/blog/main/study-media/']){
      try{
        const res=await fetch(from+pack+'.bin',{redirect:'manual'});
        if(res.status!==200)continue;
        const raw=new Uint8Array(await res.arrayBuffer());
        compressed=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.subarray(0,12),additionalData:purpose(name)},key,raw.subarray(12));
        break;
      }catch{}
    }
    if(!compressed)return fail(503);
  }else compressed=await open(key,name,docs[id][format]);
  const stream=new Response(compressed).body.pipeThrough(new DecompressionStream('gzip'));
  if(format==='json')return new Response(stream,{headers:{...base,'Content-Type':'application/json; charset=utf-8'}});
  return new Response(stream,{headers:{...base,'Content-Type':format==='zip'?'application/zip':'application/octet-stream','Content-Disposition':'attachment; filename="'+(format==='zip'?'Shuijing-study-materials.zip':name)+'"'}});
}

function validStrokes(value){
  return Array.isArray(value)&&value.length<=5000&&value.every(stroke=>{
    if(!Array.isArray(stroke)||stroke.length!==3)return false;
    const [color,width,points]=stroke;
    return Number.isInteger(color)&&color>=0&&color<=5&&Number.isInteger(width)&&width>=1&&width<=32&&
      Array.isArray(points)&&points.length>=2&&points.length<=40000&&points.length%2===0&&
      points.every(n=>Number.isInteger(n)&&n>=0&&n<=100000);
  });
}
async function annotations(req,db,key,id){
  const name=collection+':ink:'+id;
  const record=await db.prepare('SELECT revision,data FROM study_pages WHERE item=?').bind(name).first();
  const rev=record?.revision??0;
  if(req.method==='GET'||req.method==='HEAD'){
    const strokes=record?JSON.parse(dec.decode(await open(key,'ink:'+id+':'+rev,record.data))):[];
    return json({rev,strokes});
  }
  if(req.method!=='PUT')return fail(405);
  const next=await read(req,1048576);
  if(!next)return fail(413);
  if(!Number.isSafeInteger(next.rev)||next.rev<0||!validStrokes(next.strokes))return fail(422);
  if(rev!==next.rev)return fail(409);
  const cipher=await seal(key,'ink:'+id+':'+(rev+1),enc.encode(JSON.stringify(next.strokes)));
  const updated=!rev?
    await db.prepare('INSERT INTO study_pages (item,revision,data,updated) VALUES (?,1,?,?) ON CONFLICT(item) DO NOTHING RETURNING revision').bind(name,cipher,Date.now()).first():
    await db.prepare('UPDATE study_pages SET revision=revision+1,previous=NULL,data=?,updated=? WHERE item=? AND revision=? RETURNING revision').bind(cipher,Date.now(),name,rev).first();
  return updated?json({rev:updated.revision}):fail(409);
}
async function route(req,env,url) {
  if(url.origin!=='https://shuijing.win'||(req.headers.has('Origin')&&req.headers.get('Origin')!==url.origin))return fail(403);
  if(url.pathname==='/study')return redirect();
  const path=url.pathname.slice('/study/'.length),api=path.startsWith('api/');
  if(!['GET','HEAD','POST','PUT'].includes(req.method))return fail(405);
  const get=req.method==='GET'||req.method==='HEAD';
  if(!get&&(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||'')||
    (req.headers.get('Origin')!==url.origin&&req.headers.get('Sec-Fetch-Site')!=='same-origin')))return fail(403);
  if(path==='api/login')return req.method==='POST'?login(req,env):fail(405);
  const db=env.DB,session=await getSession(req,db);
  if(path==='api/logout'&&req.method==='POST'){
    if(session)await db.batch([db.prepare('DELETE FROM study_tutor_keys WHERE sid=?').bind(session.sid),db.prepare('DELETE FROM study_sessions WHERE sid=?').bind(session.sid)]);
    return json({ok:true},200,cookie('',0))
  }
  if(!session){
    if(api||path.startsWith('paper/'))return fail(401);
    if(path===''&&get)return new Response(loginPage,{headers:htmlHeaders});
    return redirect()
  }
  if(path.startsWith('api/tutor/'))return tutor(req,env,path,{...session,tutorKey:await session.tutorKey()},{read,fail,json,seal,open,enc,dec,bytes,base});
  const {key}=session;
  const ink=/^api\/ink\/([a-z0-9-]{1,96})$/.exec(path);
  if(ink)return annotations(req,db,key,ink[1]);
  if(get&&path==='papers/check/')return new Response(checkPage,{headers:htmlHeaders});
  if(get&&(path==='api/catalog'||path==='api/lectures'))return json(JSON.parse(dec.decode(await open(key,'catalog',bundle.catalog))).filter(r=>r.id.startsWith('note-')===(path==='api/lectures')));
  const reading=/^api\/reading\/([a-z0-9-]{1,64})$/.exec(path);
  if(get&&reading)return documentReply(key,reading[1],'json');
  const download=/^download\/([a-z0-9-]{1,64})\.(md|tex|zip)$/.exec(path);
  if(get&&download)return documentReply(key,download[1],download[2]);
  const image=/^paper\/([a-z0-9-]{1,64})\/([1-9][0-9]{0,3})$/.exec(path);
  if(get&&image)return pageImage(key,image[1],Number(image[2]));
  if(get&&path==='api/summary')return summary(db,key);
  const item=/^api\/state\/([a-z-]+)$/.exec(path)?.[1];
  if(kinds.includes(item)){
    if(get)return json(await loadState(db,key,item));
    if(req.method==='PUT')return saveState(req,db,key,item);
    return fail(405)
  }
  if(get&&path==='')return resource(req,key,'home');
  const page=path.replace(/\/$/,'');
  if(get&&(kinds.includes(page)||page==='noteshelf'||page==='courses'))return resource(req,key,page);
  return fail(404)
}
export async function handleStudy(req,env,url){
  try{
    const response=await route(req,env,url);
    return req.method==='HEAD'?new Response(null,{status:response.status,headers:response.headers}):response;
  }catch{return fail(503)}
}

// Optional, authenticated end-to-end image check. It never changes reading positions.
const checkPage=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>试卷加载检查 · 水镜手记</title>
<style>
body{font:16px/1.8 system-ui;color:#193d36;background:#f6f7f0;margin:8vh auto;padding:0 20px;max-width:640px}
h1{font-size:25px}a{color:#146458}button{color:white;background:#11685a;padding:10px 22px;border:0;border-radius:10px;font:inherit}
progress{width:100%;height:16px;accent-color:#11685a}li{margin:8px 0}small{color:#56746c}
</style><main><a href="/study/papers/">← 试卷目录</a><h1>试卷加载检查</h1>
<p>逐页检查试卷能否正常显示，不会改变阅读进度。完整检查约需 100 MB 流量，建议连接无线网络。</p>
<button id="start">开始检查</button>
<p role="status" id="msg">尚未开始</p><progress id="bar" max="1" value="0"></progress>
<ul id="issues"></ul><small>离开此页即可停止检查。</small></main>
<script>
const el=id=>document.getElementById(id);
function check(task,attempt=0){
  return new Promise(resolve=>{
    const img=new Image(),timer=setTimeout(()=>end(false),20000);
    function end(ok){
      clearTimeout(timer);img.onload=img.onerror=null;
      if(!ok)img.removeAttribute('src');
      if(!ok&&!attempt)resolve(check(task,1));
      else resolve([ok,attempt]);
    }
    img.onload=()=>end(img.naturalWidth>0&&img.naturalHeight>0);
    img.onerror=()=>end(false);
    img.src='/study/paper/'+task.doc.id+'/'+task.page;
  });
}
el('start').onclick=async()=>{
  el('start').disabled=true;el('issues').textContent='';el('msg').textContent='正在读取目录…';
  try{
    const response=await fetch('/study/api/catalog',{cache:'no-store'});
    if(response.status===401){location.replace('/study/');return}
    if(!response.ok)throw Error();
    const lectures=await fetch('/study/api/lectures',{cache:'no-store'});if(!lectures.ok)throw Error();const docs=[...await response.json(),...await lectures.json()],jobs=[];
    for(const doc of docs)for(let page=1;page<=doc.pages;page++)jobs.push({doc,page});
    let count=0,bad=0,again=0;
    const total=jobs.length;el('bar').max=total;el('bar').value=0;
    async function run(){
      while(jobs.length){
        const job=jobs.shift(),[ok,retry]=await check(job);
        again+=retry;
        if(!ok){
          bad++;
          const li=document.createElement('li'),a=document.createElement('a');
          a.href=(job.doc.id.startsWith('note-')?'/study/noteshelf/#':'/study/papers/#')+job.doc.id+'/'+job.page;
          a.textContent=job.doc.subject+' · '+job.doc.title+' · 第 '+job.page+' 页';
          li.append(a);el('issues').append(li);
        }
        el('bar').value=++count;
        el('msg').textContent=(count===total?'检查完成':'检查中')+'　'+count+' / '+total+' 页，成功 '+(count-bad)+' 页，失败 '+bad+' 页，重试 '+again+' 页';
      }
    }
    await Promise.all(Array.from({length:4},()=>run()));
  }catch{el('msg').textContent='暂时无法检查，请确认已登录并重试。'}
  finally{el('start').disabled=false}
};
</script></html>`;

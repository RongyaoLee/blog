// GitHub Pages serves the journal. Only this Worker writes to D1.
import {handleOwner,getIdentity} from './owner.mjs';
const provinces = {
  AH:'安徽',BJ:'北京',CQ:'重庆',FJ:'福建',GD:'广东',GS:'甘肃',GX:'广西',
  GZ:'贵州',HA:'河南',HB:'湖北',HE:'河北',HI:'海南',HK:'香港',HL:'黑龙江',
  HN:'湖南',JL:'吉林',JS:'江苏',JX:'江西',LN:'辽宁',MO:'澳门',NM:'内蒙古',
  NX:'宁夏',QH:'青海',SC:'四川',SD:'山东',SH:'上海',SN:'陕西',SX:'山西',
  TJ:'天津',TW:'台湾',XJ:'新疆',XZ:'西藏',YN:'云南',ZJ:'浙江'
};
const numeric = {
  11:'北京',12:'天津',13:'河北',14:'山西',15:'内蒙古',21:'辽宁',22:'吉林',23:'黑龙江',
  31:'上海',32:'江苏',33:'浙江',34:'安徽',35:'福建',36:'江西',37:'山东',41:'河南',
  42:'湖北',43:'湖南',44:'广东',45:'广西',46:'海南',50:'重庆',51:'四川',52:'贵州',
  53:'云南',54:'西藏',61:'陕西',62:'甘肃',63:'青海',64:'宁夏',65:'新疆',
  71:'台湾',81:'香港',82:'澳门'
};
const countries = new Intl.DisplayNames(['zh-Hans'],{type:'region',fallback:'none'});
function region(cf) {
  const code=cf?.country;
  if(!code || !/^[A-Z]{2}$/.test(code) || code==='XX' || code==='ZZ')return '';
  if(code==='CN')return provinces[cf.regionCode] || numeric[cf.regionCode] || '中国';
  return countries.of(code)||'';
}
function browser(ua) {
  // Publish only the browser family and major version, never a raw UA string.
  for(const [name,pattern] of [
    ['微信',/MicroMessenger\/(\d{1,4})/i],
    ['QQ 浏览器',/M?QQBrowser\/(\d{1,4})/i],
    ['Edge',/Edg(?:e|A|iOS)?\/(\d{1,4})/i],
    ['Opera',/(?:OPR|OPiOS)\/(\d{1,4})/i],
    ['Firefox',/(?:Firefox|FxiOS)\/(\d{1,4})/i],
    ['Samsung Internet',/SamsungBrowser\/(\d{1,4})/i],
    ['Chrome',/(?:Chrome|CriOS)\/(\d{1,4})/i],
    ['Safari',/Version\/(\d{1,4}).+Safari/i]
  ]) {
    const match=pattern.exec(ua);
    if(match)return name+' '+match[1];
  }
  return '';
}
const schema=[
  `CREATE TABLE IF NOT EXISTS comments(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT NOT NULL,
    nickname TEXT NOT NULL,
    message TEXT NOT NULL,
    avatar INTEGER NOT NULL,
    browser TEXT NOT NULL,
    region TEXT NOT NULL,
    created INTEGER NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0,
    reply_to INTEGER,
    is_owner INTEGER,
    github_id INTEGER,
    github_login TEXT
  )`,
  'CREATE INDEX IF NOT EXISTS thread ON comments(topic,hidden,id DESC)'
];
let ready;
async function ensureSchema(db) {
  await db.batch(schema.map(sql=>db.prepare(sql)));
  async function columnNames(){
    const {results}=await db.prepare('PRAGMA table_info(comments)').all();
    return new Set(results.map(column=>column.name));
  }
  let names=await columnNames();
  for(const [column,type] of Object.entries({reply_to:'INTEGER',is_owner:'INTEGER',github_id:'INTEGER',github_login:'TEXT'})){
    if(names.has(column))continue;
    try{
      await db.prepare('ALTER TABLE comments ADD COLUMN '+column+' '+type).run();
    }catch(err){
      // Another isolate can complete this migration after the first check.
      names=await columnNames();
      if(!names.has(column))throw err;
    }
  }
}
async function initialize(db) {
  if(!ready)ready=ensureSchema(db).catch(err=>{ready=undefined;throw err});
  await ready;
}
const columns='id,nickname,message,avatar,browser,region,created,is_owner,github_id,github_login';
const visibleComments=`SELECT c.${columns.split(',').join(',c.')},c.reply_to,
  p.nickname AS parent_name,substr(p.message,1,100) AS parent_message,p.is_owner AS parent_owner
  FROM comments c LEFT JOIN comments p ON p.id=c.reply_to AND p.topic=c.topic AND p.hidden=0
  WHERE c.topic=? AND c.hidden=0`;
const pageSQL=visibleComments+' AND c.id<? ORDER BY c.id DESC LIMIT 21';
async function previousParents(db,topic,items){
  const seen=new Set(items.map(item=>item.id));
  const ids=[...new Set(items.map(item=>item.reply).filter(ref=>ref?.nickname && !seen.has(ref.id)).map(ref=>ref.id))];
  if(!ids.length)return [];
  // Keep the page cursor on the 20 newest messages. Fetch their older ancestors
  // separately, stopping at any hidden parent. UNION deduplicates shared paths.
  const sql=`WITH RECURSIVE ancestors(id) AS (
      SELECT id FROM comments WHERE topic=? AND hidden=0 AND id IN (${ids.map(()=>'?').join(',')})
      UNION
      SELECT c.reply_to FROM ancestors a JOIN comments c ON c.id=a.id
        WHERE c.topic=? AND c.hidden=0 AND c.reply_to IS NOT NULL LIMIT 64
    ) ${visibleComments} AND c.id IN (SELECT id FROM ancestors) ORDER BY c.id DESC`;
  const {results}=await db.prepare(sql).bind(topic,...ids,topic,topic).all();
  return results.map(withReply);
}
function publicComment({is_owner,github_id,github_login,...item}){
  if(is_owner!==1 && github_id && github_login){
    item.githubId=github_id;
    item.githubLogin=github_login;
  }
  return {...item,isOwner:is_owner===1};
}
function withReply({reply_to,parent_name,parent_message,parent_owner,...item}){
  item.reply=reply_to===null?null:parent_name===null?{id:reply_to}:
    {id:reply_to,nickname:parent_name,message:parent_message,isOwner:parent_owner===1};
  return publicComment(item);
}
function reservedName(name){
  const key=name.normalize('NFKD').replace(/[\p{Default_Ignorable_Code_Point}\p{M}\p{Cf}\p{P}\p{S}\s]/gu,'');
  return /^(?:shuijing|水镜|水鏡|站长|站長|站主|博主|管理员|管理員|admin|owner)+$/iu.test(key);
}
const wishColumns='id,message,nickname,created,avatar';
const graphemes=new Intl.Segmenter('zh',{granularity:'grapheme'});
function validateWish(data,nickname,message) {
  if(typeof data.nickname!=='undefined' && typeof data.nickname!=='string' ||
     typeof data.website!=='undefined' && data.website!=='')return '请检查祝福内容。';
  if([...graphemes.segment(nickname)].length>12)return '昵称限 12 个字符。';
  if(!message || [...message].length>80)return '祝福限 1 到 80 个字符。';
  for(const text of [nickname,message]){
    if(!/[^\s\p{Cf}\p{M}]/u.test(text) || /\p{Cs}/u.test(text))return '请填写可见文字。';
    if(/(?:https?:|www\.|\/\/)/i.test(text.normalize('NFKC')))return '祝福和昵称中请勿添加链接。';
  }
}
const clean=value=>typeof value==='string'?value.normalize('NFC').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim():'';

const maxBytes=8192;
async function readBody(stream,limit=maxBytes) {
  if(!stream)return '';
  const reader=stream.getReader();
  const bytes=new Uint8Array(limit);
  let size=0;
  while(true) {
    const {value,done}=await reader.read();
    if(done)return new TextDecoder().decode(bytes.subarray(0,size));
    if(size+value.byteLength>limit) {
      reader.cancel().catch(()=>{});
      return null;
    }
    bytes.set(value,size);
    size+=value.byteLength;
  }
}

// Simple Newsletter accepts query parameters only. Keep them off the browser
// URL, never forward headers or redirects, and never echo its personalized text.
const newsletterFeed='https://shuijing.win/index.xml';
const subscriptionFailure='暂时无法确认订阅请求，请稍后查看邮箱或重试。';
const emailPattern=/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;
async function subscribe(req,env,send,error){
  const busy=()=>error('订阅请求过多，请稍后再试。',429);
  const unavailable=()=>error(subscriptionFailure,503);
  const invalid=()=>error('请填写有效的邮箱地址。');
  const limit=1024;
  if(Number(req.headers.get('Content-Length'))>limit)return error('订阅请求过长。',413);
  const body=await readBody(req.body,limit);
  if(body===null)return error('订阅请求过长。',413);
  let data;
  try{data=JSON.parse(body)}catch{return invalid()}
  if(typeof data?.email!=='string'||/[\r\n]/.test(data.email)||
      ('website' in data&&data.website!=='')||Object.keys(data).some(k=>!['email','website'].includes(k)))
    return invalid();
  const email=data.email.trim();
  if(email.length>254||email.indexOf('@')>64||email.startsWith('.')||email.includes('..')||
     email.includes('.@')||!emailPattern.test(email))return invalid();
  const key='subscribe:'+(req.headers.get('CF-Connecting-IP')||'unknown');
  if(!(await env.POST_LIMIT.limit({key})).success)return busy();
  const url=new URL('https://simple-newsletter.com/v1/subscriptions/');
  url.searchParams.set('uri',newsletterFeed);
  url.searchParams.set('email',email);
  const response=await fetch(url,{
    method:'GET',headers:{Accept:'application/json'},cache:'no-store',redirect:'error',
    credentials:'omit',signal:AbortSignal.timeout(12000)
  });
  if(response.status===429)return busy();
  if(![200,400].includes(response.status)||response.redirected||
     response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return unavailable();
  const reply=await readBody(response.body,4096);
  if(!reply)return unavailable();
  const {title,detail}=JSON.parse(reply);
  if(typeof title!=='string'||typeof detail!=='string')return unavailable();
  if(response.status===200){
    if(title==='Subscription requested'||title==='An email confirmation has been sent to '+email+'.')
      return send({ok:true});
    return unavailable();
  }
  // The client should not be able to discover who is already on the list.
  if(detail==='You are already subscribed to this feed.'||detail==='Subscription already active')return send({ok:true});
  if(detail==='Invalid email address')return invalid();
  if(detail.startsWith('Too many requests'))return busy();
  return unavailable();
}

export default {
  async fetch(req,env) {
    const url=new URL(req.url);
    const origin=req.headers.get('Origin');
    const allowed=(env.SITE_ORIGIN||'').split(',').map(s=>s.trim());
    const onSite=allowed.includes(url.origin);
    if(url.pathname!==(onSite?'/api/comments':'/comments'))return new Response('Not found',{status:404});
    // Browsers may omit Origin for same-origin GET. Never infer it for writes.
    const siteRead=onSite && req.method==='GET' && origin===null &&
      ['same-origin','none',null].includes(req.headers.get('Sec-Fetch-Site'));
    if(!siteRead && (!origin || origin==='null' || !allowed.includes(origin) || (onSite && origin!==url.origin)))
      return Response.json({error:'请求来源无效。'},{status:403,headers:{'Cache-Control':'no-store'}});
    const headers={
      'Vary':'Origin, Sec-Fetch-Site',
      'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers':'Content-Type, Authorization',
      'Access-Control-Max-Age':'600','Cache-Control':'no-store',
      'X-Content-Type-Options':'nosniff'
    };
    if(origin)headers['Access-Control-Allow-Origin']=origin;
    const send=(body,status=200)=>Response.json(body,{headers,status});
    const error=(message,status=400)=>send({error:message},status);
    const newsletter=url.searchParams.has('subscribe');
    if(newsletter){
      if(!onSite)return error('订阅仅限本站。',403);
      if(req.method!=='POST')return error('方法不支持。',405);
      if(url.search!=='?subscribe=1'||req.headers.has('Authorization'))return error('无效的订阅请求。');
    }
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(!['GET','POST'].includes(req.method))return error('方法不支持。',405);
    const topic=url.searchParams.get('topic')||'';
    const wish=topic==='christmas/2026';
    const publicLogin=url.searchParams.has('github');
    const action=url.searchParams.get(publicLogin?'github':'owner');
    const moderate=url.searchParams.get('moderate');
    if((action!==null || moderate!==null) && req.method!=='POST')return error('方法不支持。',405);
    if(moderate!==null && (action!==null || wish || !['delete','restore'].includes(moderate) ||
      url.searchParams.getAll('moderate').length!==1 || url.searchParams.getAll('topic').length!==1))
      return error('无效的管理操作。');
    if(!newsletter && action===null && !wish && !/^notes\/[a-z0-9-]{1,120}$/.test(topic))return error('文章地址无效。');
    try {
      if(req.method==='GET') {
        if(wish) {
          await initialize(env.DB);
          const {results}=await env.DB.prepare(
            'SELECT '+wishColumns+' FROM comments WHERE topic=? AND hidden=0 ORDER BY id DESC LIMIT 60'
          ).bind(topic).all();
          return send({items:results,more:false});
        }
        const before=Number(url.searchParams.get('before')??Number.MAX_SAFE_INTEGER);
        if(!Number.isSafeInteger(before)||before<1)return error('页码无效。');
        await initialize(env.DB);
        const {results}=await env.DB.prepare(pageSQL).bind(topic,before).all();
        const items=results.slice(0,20).map(withReply),more=results.length>20;
        const parents=more?await previousParents(env.DB,topic,items):[];
        return send(parents.length?{items,more,parents}:{items,more});
      }
      if(req.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return error('请求格式无效。',415);
      const length=req.headers.get('Content-Length');
      if(length!==null && !/^\d+$/.test(length))return error('请求长度无效。');
      if(Number(length)>maxBytes)return error('请求正文不能超过 8192 字节。',413);
      if(newsletter)return await subscribe(req,env,send,error);
      if(action!==null){
        if(wish || url.searchParams.getAll('owner').length+url.searchParams.getAll('github').length!==1 ||
          !['start','poll','status','logout'].includes(action))return error('无效的登录操作。');
        const result=await handleOwner(req,env,action,publicLogin);
        if(!result)return error('无效的登录操作。');
        const response=new Response(result.body,result);
        for(const [key,value] of Object.entries(headers))response.headers.set(key,value);
        return response;
      }
      let identity=null;
      if(moderate!==null || req.headers.has('Authorization')){
        if(wish)return error('祝福墙不支持登录身份。');
        identity=await getIdentity(req,env);
        if(!identity)return error('登录已失效，请重新登录。',401);
        if(moderate!==null && identity.owner!==true)return error('只有站主可管理留言。',403);
      }
      const owner=identity?.owner===true;
      const visitor=owner?null:identity;
      // The platform holds a temporary rate-limit counter. No IP column or IP lookup API.
      const key=req.headers.get('CF-Connecting-IP')||'unknown';
      if(moderate===null && !(await env.POST_LIMIT.limit({key})).success)return error('留言太快了，请稍后再试。',429);
      const body=await readBody(req.body);
      if(body===null)return error('请求正文不能超过 8192 字节。',413);
      let data;
      try{data=JSON.parse(body)}catch{return error('请求正文必须是有效的 JSON。')}
      if(moderate!==null){
        if(!Number.isSafeInteger(data?.id) || data.id<1 || Object.keys(data).length!==1)
          return error('留言编号无效。');
        await initialize(env.DB);
        const updated=await env.DB.prepare(
          'UPDATE comments SET hidden=? WHERE id=? AND topic=? RETURNING id'
        ).bind(moderate==='delete'?1:0,data.id,topic).first();
        return updated?send({ok:true}):error('未找到这条留言。',404);
      }
      if(!data||data.website)return error('请检查留言内容。');
      if(wish && Object.hasOwn(data,'replyTo'))return error('祝福墙不支持回复。');
      const replyTo=data.replyTo??null;
      const invalidReply=()=>error('无法回复这条留言，请刷新后重试。');
      if(replyTo!==null && (!Number.isSafeInteger(replyTo)||replyTo<1))return invalidReply();
      const customName=clean(data.nickname).replace(/\s+/g,' ');
      const useLogin=visitor && (!customName || customName===visitor.login);
      const nickname=owner?'shuijing':useLogin?(reservedName(visitor.login)?'GitHub 访客':visitor.login):
        customName||'匿名访客';
      const message=clean(data.message);
      if(wish) {
        const issue=validateWish(data,nickname,message);
        if(issue)return error(issue);
      }else if((!useLogin && nickname.length>20)||!message||message.length>1000)return error('昵称限 20 字，留言限 1 到 1000 字。');
      if(!owner && reservedName(nickname))return error('请换一个昵称。');
      if((message.match(/https?:\/\//ig)||[]).length>3)return error('请减少留言中的链接。');
      const avatarCount=wish?6:2147483648;
      const avatar=owner?0:Number.isInteger(data.avatar)&&data.avatar>=0&&data.avatar<avatarCount
        ?data.avatar:crypto.getRandomValues(new Uint32Array(1))[0]%avatarCount;
      const now=Date.now();
      await initialize(env.DB);
      const target=' FROM comments WHERE id=? AND topic=? AND hidden=0';
      const insert=env.DB.prepare(
        'INSERT INTO comments(topic,nickname,message,avatar,browser,region,created,reply_to,is_owner,github_id,github_login) '+
        'SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE (? IS NULL OR EXISTS (SELECT 1'+target+')) AND NOT EXISTS '+
        '(SELECT id FROM comments WHERE topic=? AND message=? AND created>? LIMIT 1) RETURNING '+(wish?wishColumns:columns)
      ).bind(topic,nickname,message,avatar,wish?'':browser(req.headers.get('User-Agent')||''),wish?'':region(req.cf),now,
        replyTo,owner?1:0,visitor?.githubId??null,visitor?.login??null,replyTo,replyTo,topic,topic,message,now-60000);
      // A D1 batch keeps the visible quote and the conditional write in one transaction.
      let item;
      if(replyTo!==null){
        const quote=env.DB.prepare('SELECT id,nickname,substr(message,1,100) AS message,is_owner'+target).bind(replyTo,topic);
        const [parent,created]=await env.DB.batch([quote,insert]);
        if(!parent.results.length)return invalidReply();
        item=created.results[0];
        if(item)item.reply=publicComment(parent.results[0]);
      }else{
        item=await insert.first();
        if(item&&!wish)item.reply=null;
      }
      return item?send({item:wish?item:publicComment(item)},201):error('这条留言刚刚已经发表。',409);
    }catch{
      if(newsletter)return error(subscriptionFailure,503);
      return error('评论服务暂时不可用，请稍后重试。',503);
    }
  }
};

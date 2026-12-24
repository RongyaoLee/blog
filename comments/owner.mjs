// Origin, method and content type are enforced by the Worker router.
const OWNER_ID = 121116758;
const SESSION_SECONDS = 7 * 86400;
const encoder = new TextEncoder();
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const digest = async value => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));
const json = (data, status = 200) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}});
const error = (message, status) => json({error:message}, status);
const expired = () => error('授权码已失效，请重新登录。', 410);
const unauthorized = () => error('请重新登录。', 401);
const pending = interval => json({pending:true, interval});
const ownerProfile = {owner:true,login:'shuijing',githubId:OWNER_ID};
const validId = id => Number.isSafeInteger(id) && id > 0;
const validLogin = login => typeof login === 'string' && /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(login);
// Preserve pending owner challenges across this deployment, but never let a
// client switch the purpose of an authorization between start and poll.
const challengeHash = (challenge, publicLogin) => digest(publicLogin ? 'github:'+challenge : challenge);

const databases = new WeakMap();
async function initialize(db) {
  if (!databases.has(db)) {
    databases.set(db, db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS owner_devices(
        hash TEXT PRIMARY KEY, app TEXT NOT NULL, device TEXT NOT NULL,
        expires INTEGER NOT NULL, next_poll INTEGER NOT NULL, delay INTEGER NOT NULL)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS owner_sessions(
        hash TEXT PRIMARY KEY, app TEXT NOT NULL, expires INTEGER NOT NULL)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS github_sessions(
        hash TEXT PRIMARY KEY, app TEXT NOT NULL, user_id INTEGER NOT NULL,
        login TEXT NOT NULL, expires INTEGER NOT NULL)`)
    ]).catch(e => { databases.delete(db); throw e; }));
  }
  await databases.get(db);
}

async function session(request, env, publicLogin, remove = false) {
  const token = /^Bearer ([a-f0-9]{64})$/i.exec(request.headers.get('Authorization') || '')?.[1];
  if (!token || !env.GITHUB_CLIENT_ID) return null;
  await initialize(env.DB);
  const hash = await digest(token);
  const lookup = (table,fields) => {
    const condition = 'WHERE hash=? AND app=? AND expires>?';
    const sql = remove ? 'DELETE FROM '+table+' '+condition+' RETURNING '+fields
                       : 'SELECT '+fields+' FROM '+table+' '+condition;
    return env.DB.prepare(sql).bind(hash, env.GITHUB_CLIENT_ID, Date.now()).first();
  };
  // Legacy clients assume ANY accepted token grants moderation. Keep the
  // original table strictly owner-only, even if an account changes its login.
  let row = await lookup('owner_sessions','expires');
  let profile = ownerProfile;
  if (!row && publicLogin) {
    row = await lookup('github_sessions','user_id,login,expires');
    if (!row || !validId(row.user_id) || row.user_id===OWNER_ID || !validLogin(row.login)) return null;
    profile = {owner:false,login:row.login,githubId:row.user_id};
  }
  if (!row) return null;
  const expiresIn = Math.ceil((row.expires-Date.now())/1000);
  return expiresIn > 0 ? {...profile,expiresIn} : null;
}

export async function isOwner(request, env) {
  return Boolean(await session(request, env, false));
}

export const getIdentity = (request,env) => session(request,env,true);

const exchangeURL = 'https://github.com/login/oauth/access_token';
const deviceErrors = new Map([
  ['incorrect_client_credentials','应用 ID 无效'],
  ['device_flow_disabled','应用未启用设备授权'], ['unsupported_grant_type','授权类型不受支持']
]);

class GitHubResponseError extends Error {}
function githubFailure(stage, e) {
  const reason = e instanceof GitHubResponseError ? e.message
    : e?.name === 'TimeoutError' ? '请求超时' : '网络异常';
  return error('GitHub '+stage+'失败（'+reason+'），请重新登录。',502);
}

async function github(url, fields, token) {
  const headers = {Accept:'application/json', 'User-Agent':'shuijing-comments'};
  if (fields) headers['Content-Type']='application/x-www-form-urlencoded';
  if (token) headers.Authorization = 'Bearer '+token;
  const response = await fetch(url, {
    method:fields ? 'POST' : 'GET', headers, redirect:'manual',
    body:fields ? new URLSearchParams(fields) : undefined,
    signal:AbortSignal.timeout(10000)
  });
  const failure = detail => new GitHubResponseError('HTTP '+response.status+(detail ? '，'+detail : ''));
  const exchange = url === exchangeURL;
  // Only OAuth errors can be useful on 4xx. Never accept a token from such a reply.
  if (!response.ok && !(exchange && response.status >= 400 && response.status < 500))
    throw failure();
  const data = await response.json().catch(()=>null);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw failure('响应格式异常');
  if (exchange && 'error' in data) {
    if ('access_token' in data) throw failure('授权响应异常');
    const {error,interval} = data;
    if (['authorization_pending','slow_down','access_denied','expired_token','incorrect_device_code'].includes(error))
      return {error,interval};
    throw failure(deviceErrors.get(error) || '授权请求被拒绝');
  }
  if (!response.ok) throw failure();
  if (exchange && !(typeof data.access_token === 'string' && data.access_token))
    throw failure('缺少授权令牌');
  return data;
}

async function start(request, env, publicLogin) {
  const key = 'owner:start:'+(request.headers.get('CF-Connecting-IP') || 'unknown');
  if (!(await env.POST_LIMIT.limit({key})).success) return error('登录请求过多，请稍后再试。',429);
  const {DB:db, GITHUB_CLIENT_ID:app} = env;
  let data;
  try {
    data=await github('https://github.com/login/device/code',{client_id:app});
  } catch(e) {
    return githubFailure('签发设备码',e);
  }
  if (!data.device_code || !data.user_code || !(Number.isSafeInteger(data.expires_in) && data.expires_in > 0)
      || !(Number.isSafeInteger(data.interval) && data.interval > 0)) {
    return error('无法获取 GitHub 授权码。',502);
  }
  const challenge = random(), hash = await challengeHash(challenge,publicLogin);
  const interval = data.interval, expiresIn = Math.min(900,data.expires_in);
  const now = Date.now();
  try{await initialize(db)}catch{return error('登录服务暂时不可用。',503)}
  try{await db.batch([
    db.prepare('DELETE FROM owner_devices WHERE expires<=?').bind(now),
    db.prepare('DELETE FROM owner_sessions WHERE expires<=?').bind(now),
    db.prepare('DELETE FROM github_sessions WHERE expires<=?').bind(now),
    db.prepare('INSERT INTO owner_devices(hash,app,device,expires,next_poll,delay) VALUES(?,?,?,?,?,?)')
      .bind(hash,app,data.device_code,now+1000*expiresIn,now+1000*interval,interval)
  ])}catch{return error('暂时无法保存登录请求。',503)}
  return json({userCode:data.user_code, challenge, interval, expiresIn});
}

async function readChallenge(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(1024);
  let n = 0;
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    if (n+value.length > bytes.length) {
      reader.cancel().catch(()=>{});
      return null;
    }
    bytes.set(value,n);
    n += value.length;
  }
  try { return JSON.parse(new TextDecoder().decode(bytes.subarray(0,n)))?.challenge; }
  catch { return null; }
}

async function poll(request, env, publicLogin) {
  const {DB:db, GITHUB_CLIENT_ID:app} = env;
  const challenge = await readChallenge(request);
  if (typeof challenge !== 'string' || !/^[a-f0-9]{64}$/.test(challenge)) return expired();
  const hash = await challengeHash(challenge,publicLogin);
  await initialize(db);
  const now = Date.now();
  // A negative next_poll means one request owns the exchange. Only a pending
  // response reopens the challenge, with a fresh delay measured from that reply.
  const row = await db.prepare(`UPDATE owner_devices SET next_poll=-1
    WHERE hash=? AND app=? AND expires>? AND next_poll BETWEEN 0 AND ?
    RETURNING device,delay,expires`).bind(hash,app,now,now).first();
  if (!row) {
    const wait = await db.prepare('SELECT delay FROM owner_devices WHERE hash=? AND app=? AND expires>?')
      .bind(hash,app,now).first();
    return wait ? pending(wait.delay) : expired();
  }
  let result;
  try {
    result = await github(exchangeURL, {
      client_id:app, device_code:row.device, grant_type:'urn:ietf:params:oauth:grant-type:device_code'
    });
  } catch (e) {
    await db.prepare('DELETE FROM owner_devices WHERE hash=?').bind(hash).run();
    return githubFailure('轮询授权',e);
  }
  if (result.error === 'authorization_pending' || result.error === 'slow_down') {
    const delay = Math.max(row.delay+(result.error === 'slow_down' ? 5 : 0),
      Number.isSafeInteger(result.interval) ? result.interval : 0);
    await db.prepare('UPDATE owner_devices SET delay=?,next_poll=? WHERE hash=?')
      .bind(delay,Date.now()+1000*delay,hash).run();
    return Date.now() < row.expires ? pending(delay) : expired();
  }
  await db.prepare('DELETE FROM owner_devices WHERE hash=?').bind(hash).run();
  if (result.error === 'access_denied') return error('GitHub 授权已取消。',403);
  if (result.error || !result.access_token || Date.now() >= row.expires) return expired();
  let user;
  try {
    user = await github('https://api.github.com/user', null, result.access_token);
  } catch (e) {
    return githubFailure('核验账号',e);
  }
  const id = typeof user.id === 'string' && /^[1-9]\d{0,15}$/.test(user.id) ? Number(user.id) : user.id;
  if (!validId(id)) return error('无法核验 GitHub 账号。',502);
  if (id !== OWNER_ID && !publicLogin) return error('此 GitHub 账号不是站主。',403);
  if (id !== OWNER_ID && !validLogin(user.login)) return error('无法核验 GitHub 用户名。',502);
  if (Date.now() >= row.expires) return expired();
  const token = random(), sessionHash = await digest(token), expires = Date.now()+1000*SESSION_SECONDS;
  const profile = id === OWNER_ID ? ownerProfile : {owner:false,login:user.login,githubId:id};
  if (profile.owner) {
    await db.prepare('INSERT INTO owner_sessions(hash,app,expires) VALUES(?,?,?)')
      .bind(sessionHash,app,expires).run();
  } else {
    await db.prepare('INSERT INTO github_sessions(hash,app,user_id,login,expires) VALUES(?,?,?,?,?)')
      .bind(sessionHash,app,id,profile.login,expires).run();
  }
  return json({token,expiresIn:SESSION_SECONDS,...(publicLogin ? profile : {})});
}

export async function handleOwner(request, env, action, publicLogin = false) {
  try {
    if (!env.GITHUB_CLIENT_ID) return error('GitHub 登录尚未配置。',503);
    switch (action) {
      case 'start': return await start(request, env, publicLogin);
      case 'poll': return await poll(request, env, publicLogin);
      case 'status': {
        const identity = await session(request, env, publicLogin);
        if (!identity) return unauthorized();
        return json(publicLogin ? identity : {owner:true,expiresIn:identity.expiresIn});
      }
      case 'logout': return await session(request, env, publicLogin, true) ? json({ok:true}) : unauthorized();
      default: return error('未知操作。',404);
    }
  } catch {
    return error('登录服务暂不可用，请稍后再试。',503);
  }
}

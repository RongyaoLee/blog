// Only aggregate page views. Never persist visitor identifiers or request headers.
const pages=new Set([
  'home','archive/','tools/','about/','subscribe/','old/',
  'pixel/','christmas/','fireworks.html',
  'tools/quicktype/','tools/zhixu/'
]);
export const isTrackedPage=(key,notes='notes/reopening/')=>
  pages.has(key) || (key?.startsWith('notes/') && notes.split(',').includes(key));
const automation=/bot\b|bot[-_\d]|crawler|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl\/|wget\/|python-requests/i;
const prefetch=/prefetch|prerender|preview/i;
const ready=new WeakSet();
const schema=`CREATE TABLE IF NOT EXISTS journal_views(
  page TEXT PRIMARY KEY NOT NULL,
  hits INTEGER NOT NULL,
  day INTEGER NOT NULL,
  daily INTEGER NOT NULL
) WITHOUT ROWID`;

// The empty key is the site counter. Each POST increments exactly two rows in
// one atomic statement. Only published slugs can create new rows.
const increment=`INSERT INTO journal_views(page,hits,day,daily)
  VALUES ('',1,?,1),(?,1,?,1)
  ON CONFLICT(page) DO UPDATE SET
    hits=hits+1,
    day=max(day,excluded.day),
    daily=CASE WHEN excluded.day>day THEN 1
               WHEN excluded.day=day THEN daily+1 ELSE daily END
  RETURNING page,hits,day,daily`;
const lookup=`SELECT page,hits,day,daily FROM journal_views WHERE page IN ('',?)`;

function skip(req){
  return req.cf?.botManagement?.verifiedBot ||
    automation.test(req.headers.get('User-Agent')||'') ||
    ['Purpose','Sec-Purpose','X-Moz','X-Purpose'].some(h=>prefetch.test(req.headers.get(h)||''));
}

export async function handleViews(req,env,{params,send,error,readBody}){
  const page=params.get('views');
  if([...params].length!==1 || !isTrackedPage(page,env.NOTE_PAGE_KEYS) || req.headers.has('Authorization') ||
     (req.headers.get('Content-Length')??'0')!=='0' || (req.body&&await readBody(req.body)!==''))
    return error('访问量请求无效。');
  const db=env.DB;
  const write=req.method==='POST'&&!skip(req);
  if(write){
    // This platform rate-limit key is transient and never reaches D1.
    const key='visit:'+(req.headers.get('CF-Connecting-IP')||'unknown');
    if(!(await env.VISIT_LIMIT.limit({key})).success){
      const response=error('访问过于频繁。',429);
      response.headers.set('Retry-After','60');
      return response;
    }
  }
  if(!ready.has(db)){
    if(write)await db.prepare(schema).run();
    else if(!(await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='journal_views'").all()).results.length)
      return send({total:0,today:0,page:0});
    ready.add(db);
  }
  // UTC+8 calendar day. A late request from yesterday cannot revert today's count.
  const day=Math.floor((Date.now()+8*3600000)/86400000);
  const query=write?db.prepare(increment).bind(day,page,day):db.prepare(lookup).bind(page);
  const {results}=await query.all();
  if(write&&results.length!==2)return error('此页面暂时无法计数。',503);
  const site=results.find(row=>row.page==='');
  return send({
    total:site?.hits??0,
    today:site?.day===day?site.daily:0,
    page:results.find(row=>row.page===page)?.hits??0
  });
}

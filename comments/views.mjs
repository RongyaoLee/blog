// Only aggregate page views. Never persist visitor identifiers or request headers.
const pages=new Set([
  'home','archive/','tools/','about/','subscribe/','old/','visits/',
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
const locationSchema=`CREATE TABLE IF NOT EXISTS journal_view_places(
  country TEXT NOT NULL,
  region TEXT NOT NULL,
  city TEXT NOT NULL,
  hits INTEGER NOT NULL,
  PRIMARY KEY(country,region,city)
) WITHOUT ROWID`;

// Use only geo metadata supplied by the edge, never forwarded request headers.
const numericRegions={
  11:'BJ',12:'TJ',13:'HE',14:'SX',15:'NM',21:'LN',22:'JL',23:'HL',
  31:'SH',32:'JS',33:'ZJ',34:'AH',35:'FJ',36:'JX',37:'SD',41:'HA',
  42:'HB',43:'HN',44:'GD',45:'GX',46:'HI',50:'CQ',51:'SC',52:'GZ',
  53:'YN',54:'XZ',61:'SN',62:'GS',63:'QH',64:'NX',65:'XJ',
  71:'TW',81:'HK',82:'MO'
};
const provinceCodes=new Set(Object.values(numericRegions));
const countries=new Intl.DisplayNames(['en'],{type:'region',fallback:'none'});
function location(cf){
  const country=typeof cf?.country==='string'?cf.country.trim().toUpperCase():'';
  if(!/^[A-Z]{2}$/.test(country)||['XX','ZZ','EU','UN'].includes(country)||!countries.of(country))
    return ['','',''];
  let region=String(cf.regionCode??'').trim().toUpperCase();
  if(region.startsWith(country+'-'))region=region.slice(3);
  if(!/^[A-Z0-9]{1,3}$/.test(region))region='';
  const name=typeof cf.city==='string'?cf.city.normalize('NFC').trim().replace(/\s+/gu,' '):'';
  const city=/^[\p{L}\p{M}\d .’'()/,-]{1,80}$/u.test(name)&&/\p{L}/u.test(name)&&
    !/^(?:unknown|undefined|null|n\/a)$/i.test(name)?name:'';
  if(country==='CN'){
    region=numericRegions[region]||region;
    if(['HK','MO','TW'].includes(region))return [region,'',city];
    if(!provinceCodes.has(region))region='';
  }
  return [country,region,city];
}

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
const updatePlace=`INSERT INTO journal_view_places(country,region,city,hits)
  VALUES (?,?,?,1) ON CONFLICT(country,region,city) DO UPDATE SET hits=hits+1`;

// Bound the city detail returned to a browser. Beyond the most visited cities,
// fold the long tail into the corresponding region, never discard its hits.
const breakdown=`WITH ranked AS (
    SELECT country,region,city,hits,
      row_number() OVER (ORDER BY city='',hits DESC,country,region,city) AS n
    FROM journal_view_places WHERE country<>''
  )
  SELECT country,region,CASE WHEN n<=2048 THEN city ELSE '' END AS label,sum(hits) AS count
  FROM ranked GROUP BY country,region,label
  ORDER BY count DESC,country,region,label`;
async function mapData(db){
  const queries=[db.prepare("SELECT hits FROM journal_views WHERE page=''")];
  if(ready.has(db))queries.push(db.prepare(breakdown));
  // One D1 snapshot for both sides, including when new visits arrive mid-read.
  const [site,places]=await db.batch(queries);
  const total=site.results[0]?.hits??0;
  const regions=(places?.results??[]).map(({country,region,label:city,count})=>({country,region,city,count}));
  const located=regions.reduce((sum,row)=>sum+row.count,0);
  if(located>total)throw Error('Inconsistent visit counts');
  // Include pre-migration views without assigning them fabricated locations.
  if(total>located)regions.push({country:'',region:'',city:'',count:total-located});
  return {total,located,regions};
}

function skip(req){
  return req.cf?.botManagement?.verifiedBot ||
    automation.test(req.headers.get('User-Agent')||'') ||
    ['Purpose','Sec-Purpose','X-Moz','X-Purpose'].some(h=>prefetch.test(req.headers.get(h)||''));
}

export async function handleViews(req,env,{params,send,error,readBody}){
  const page=params.get('views');
  const map=page==='map';
  if([...params].length!==1 || (!map&&!isTrackedPage(page,env.NOTE_PAGE_KEYS)) || req.headers.has('Authorization') ||
     (req.headers.get('Content-Length')??'0')!=='0' || (req.body&&await readBody(req.body)!==''))
    return error('访问量请求无效。');
  if(map&&req.method!=='GET')return error('访问地图仅支持读取。',405);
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
    if(write){
      await db.batch([db.prepare(schema),db.prepare(locationSchema)]);
      ready.add(db);
    }else{
      const {results}=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('journal_views','journal_view_places')").all();
      if(!results.some(row=>row.name==='journal_views'))
        return send(map?{total:0,located:0,regions:[]}:{total:0,today:0,page:0});
      // A legacy database remains read-only until the next actual visit.
      if(results.length===2)ready.add(db);
    }
  }
  if(map)return send(await mapData(db));
  // UTC+8 calendar day. A late request from yesterday cannot revert today's count.
  const day=Math.floor((Date.now()+8*3600000)/86400000);
  // A failed location write rolls back both site and page counters, and vice versa.
  const {results}=write?(await db.batch([
    db.prepare(increment).bind(day,page,day),
    db.prepare(updatePlace).bind(...location(req.cf))
  ]))[0]:await db.prepare(lookup).bind(page).all();
  if(write&&results.length!==2)return error('此页面暂时无法计数。',503);
  const site=results.find(row=>row.page==='');
  return send({
    total:site?.hits??0,
    today:site?.day===day?site.daily:0,
    page:results.find(row=>row.page===page)?.hits??0
  });
}

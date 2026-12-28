// Only aggregate page views. Never persist visitor identifiers or request headers.
const pages=new Set([
  'home','archive/','tools/','about/','subscribe/','old/','visits/','weiwo/','now/','friends/',
  'pixel/','christmas/','fireworks.html',
  'tools/studyinn/','tools/quicktype/','tools/zhixu/'
]);
const defaultNotes='notes/reopening/';
export const isTrackedPage=(key,notes=defaultNotes)=>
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
const daySchema=`CREATE TABLE IF NOT EXISTS journal_view_days(
  day INTEGER PRIMARY KEY,
  hits INTEGER NOT NULL
)`;
// The previous counter retained only the last active day's site-wide total.
// Seed it once, before any visit can roll that counter into the next day.
const seedDay=`INSERT OR IGNORE INTO journal_view_days(day,hits)
  SELECT day,daily FROM journal_views WHERE page=''`;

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
const noteHits=`SELECT page,hits FROM journal_views WHERE page GLOB 'notes/*'`;
function readings(notes=defaultNotes,rows=[]){
  const hits=new Map(rows.map(row=>[row.page,row.hits]));
  // Only the deployed manifest can expose a slug. Unread published notes start at zero.
  return Object.fromEntries(notes.split(',').filter(key=>/^notes\/[a-z0-9-]+\/$/.test(key))
    .map(key=>[key,hits.get(key)??0]));
}
const updatePlace=`INSERT INTO journal_view_places(country,region,city,hits)
  VALUES (?,?,?,1) ON CONFLICT(country,region,city) DO UPDATE SET hits=hits+1`;
const updateDay=`INSERT INTO journal_view_days(day,hits) VALUES (?,1)
  ON CONFLICT(day) DO UPDATE SET hits=hits+1`;
const recentDays=`SELECT day,hits FROM journal_view_days
  WHERE day BETWEEN ? AND ? OR day=(SELECT min(day) FROM journal_view_days)`;

function trend(day,site,rows=[]){
  const counts=new Map(rows.map(r=>[r.day,r.hits]));
  if(site)counts.set(site.day,site.daily);
  // A missing day is zero only within the period that was actually recorded.
  const start=Math.min(day,...counts.keys());
  const daily=Array.from({length:7},(_,i)=>{
    const d=day-6+i;
    return {date:new Date(d*86400000).toISOString().slice(0,10),
      count:counts.get(d)??(d<start?null:0)};
  });
  return {today:daily[6].count,daily};
}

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
async function mapData(db,day,notes,hasPlaces){
  const queries=[db.prepare("SELECT page,hits,day,daily FROM journal_views ORDER BY hits DESC,page")];
  if(hasPlaces)queries.push(db.prepare(breakdown));
  if(ready.has(db))queries.push(db.prepare(recentDays).bind(day-6,day));
  // Read all counters in one D1 snapshot, even when new visits arrive mid-read.
  const [counters,places,days]=await db.batch(queries);
  const site=counters.results.find(r=>r.page==='');
  const total=site?.hits??0;
  const pages=counters.results.filter(r=>isTrackedPage(r.page,notes))
    .map(r=>({page:r.page,count:r.hits,today:r.day===day?r.daily:0}));
  const regions=(places?.results??[]).map(({country,region,label:city,count})=>({country,region,city,count}));
  const located=regions.reduce((sum,row)=>sum+row.count,0);
  if(located>total)throw Error('Inconsistent visit counts');
  // Include pre-migration views without assigning them fabricated locations.
  if(total>located)regions.push({country:'',region:'',city:'',count:total-located});
  return {total,located,regions,pages,...trend(day,site,days?.results)};
}

function skip(req){
  return req.cf?.botManagement?.verifiedBot ||
    automation.test(req.headers.get('User-Agent')||'') ||
    ['Purpose','Sec-Purpose','X-Moz','X-Purpose'].some(h=>prefetch.test(req.headers.get(h)||''));
}

export async function handleViews(req,env,{params,send,error,readBody}){
  const page=params.get('views');
  const map=page==='map',weiwo=page==='weiwo/';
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
  // UTC+8 calendar day. A late request from yesterday cannot revert today's count.
  const day=Math.floor((Date.now()+8*3600000)/86400000);
  let hasPlaces=ready.has(db);
  if(!ready.has(db)){
    if(write){
      await db.batch([db.prepare(schema),db.prepare(locationSchema),db.prepare(daySchema),db.prepare(seedDay)]);
      ready.add(db);
    }else{
      const {results}=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('journal_views','journal_view_places','journal_view_days')").all();
      const tables=new Set(results.map(row=>row.name));
      if(!tables.has('journal_views')){
        if(map)return send({total:0,located:0,regions:[],pages:[],...trend(day)});
        const empty={total:0,today:0,page:0};
        if(weiwo)empty.readings=readings(env.NOTE_PAGE_KEYS);
        return send(empty);
      }
      // A legacy database remains read-only until the next actual visit.
      hasPlaces=tables.has('journal_view_places');
      if(hasPlaces&&tables.has('journal_view_days'))ready.add(db);
    }
  }
  if(map)return send(await mapData(db,day,env.NOTE_PAGE_KEYS,hasPlaces));
  // A failed write rolls back the site, page, day and location together.
  const queries=write?[
    db.prepare(increment).bind(day,page,day),
    db.prepare(updatePlace).bind(...location(req.cf)),
    db.prepare(updateDay).bind(day)
  ]:[db.prepare(lookup).bind(page)];
  // The index gets its note totals in the same batch, without counting a note visit.
  if(weiwo)queries.push(db.prepare(noteHits));
  const batch=queries.length>1?await db.batch(queries):[await queries[0].all()];
  const {results}=batch[0];
  if(write&&results.length!==2)return error('此页面暂时无法计数。',503);
  const site=results.find(row=>row.page==='');
  const counts={
    total:site?.hits??0,
    today:site?.day===day?site.daily:0,
    page:results.find(row=>row.page===page)?.hits??0
  };
  if(weiwo)counts.readings=readings(env.NOTE_PAGE_KEYS,batch.at(-1).results);
  return send(counts);
}

// Run with node comments/views.test.mjs. All requests stay in local SQLite.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker from './worker.mjs';
import {isTrackedPage} from './views.mjs';

const origin='https://shuijing.win',url=origin+'/api/comments';
const backup='https://shuijing-comments-edge.pages.dev/comments';
const zero={total:0,today:0,page:0};
const geography=({total,located,regions})=>({total,located,regions});
function fixture(){
  const db=new DatabaseSync(':memory:');
  const DB={prepare(sql){
    function bind(...args){
      return {bind,run:()=>db.prepare(sql).run(...args),
        all:()=>({results:db.prepare(sql).all(...args)})};
    }
    return bind();
  },async batch(queries){
    db.exec('BEGIN');
    try{
      const results=queries.map(query=>query.all());
      db.exec('COMMIT');
      return results;
    }catch(e){
      db.exec('ROLLBACK');
      throw e;
    }
  }};
  const limits=[];
  const env={DB,SITE_ORIGIN:origin,
    VISIT_LIMIT:{limit:async({key})=>{limits.push(key);return {success:true}}},
    POST_LIMIT:{limit:async()=>{throw Error('must not share comment limit')}}};
  function request(page='home',options={}){
    const {method='POST',headers={},suffix='',base=url,body}=options;
    const h=new Headers({'CF-Connecting-IP':'192.0.2.3','User-Agent':'Mozilla/5.0',...headers});
    if(options.origin!==null)h.set('Origin',options.origin||origin);
    const req=new Request(base+'?views='+encodeURIComponent(page)+suffix,{method,body,headers:h});
    if(options.cf)req.cf=options.cf;
    return worker.fetch(req,env);
  }
  async function read(page='home'){
    const r=await request(page,{method:'GET',origin:null});
    assert.equal(r.status,200);
    assert.equal(r.headers.get('Cache-Control'),'no-store');
    return r.json();
  }
  return {db,env,limits,request,read};
}

test('first GET never writes, POST increments site and one published page, counts persist',async()=>{
  const {request,read,db,env}=fixture();
  assert.deepEqual(await read(),zero);
  assert.equal(db.prepare('SELECT count(*) AS n FROM sqlite_master').get().n,0);
  const pages=['home','archive/','tools/','about/','subscribe/','old/','visits/','pixel/','christmas/',
    'fireworks.html','notes/reopening/','tools/quicktype/','tools/zhixu/','weiwo/','now/','friends/'];
  for(const [i,page] of pages.entries()){
    assert.equal(isTrackedPage(page),true);
    const r=await request(page,{headers:{'Content-Length':'0'}});
    assert.equal(r.status,200);
    const expected={total:i+1,today:i+1,page:1};
    if(page==='weiwo/')expected.readings={'notes/reopening/':1};
    assert.deepEqual(await r.json(),expected);
  }
  env.DB={...env.DB};
  const n=pages.length;
  assert.deepEqual(await read('notes/reopening/'),{total:n,today:n,page:1});
  const r=await request('tools/quicktype/',{base:backup,body:''});
  assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);
  assert.deepEqual(await r.json(),{total:n+1,today:n+1,page:2});
  assert.deepEqual(await read(),{total:n+1,today:n+1,page:1});
  const rows=db.prepare('SELECT * FROM journal_views').all();
  assert.equal(rows.length,n+1);
  assert.doesNotMatch(JSON.stringify(rows),/192\.0\.2|Mozilla|shuijing\.win/);
});

test('weiwo index returns only published note totals in its existing visit and never increments note reads',async()=>{
  const {request,read,env,db,limits}=fixture();
  env.NOTE_PAGE_KEYS='notes/first/,notes/next/,notes/removed/';
  assert.deepEqual(await read('weiwo/'),{...zero,readings:{'notes/first/':0,'notes/next/':0,'notes/removed/':0}});
  assert.equal(db.prepare('SELECT count(*) AS n FROM sqlite_master').get().n,0);
  for(const key of ['notes/first/','notes/first/','notes/removed/','tools/'])await request(key);
  env.NOTE_PAGE_KEYS='notes/first/,notes/next/';
  const readings={'notes/first/':2,'notes/next/':0};
  assert.deepEqual(await read('weiwo/'),{total:4,today:4,page:0,readings});
  const response=await request('weiwo/');
  const expected={total:5,today:5,page:1,readings};
  assert.deepEqual(await response.json(),expected);
  assert.deepEqual(await read('weiwo/'),expected);
  assert.deepEqual(await read('notes/first/'),{total:5,today:5,page:2});
  assert.deepEqual(await read('notes/next/'),{total:5,today:5,page:0});
  assert.equal(db.prepare("SELECT hits FROM journal_views WHERE page='notes/next/'").get(),undefined);
  assert.equal(limits.length,5);
  assert.equal('readings' in await read('map'),false);
});

test('Beijing midnight resets today only, including a read before the next visit',async t=>{
  const {request,read}=fixture();
  let now=Date.parse('2026-12-24T15:59:59.999Z');
  t.mock.method(Date,'now',()=>now);
  await request();
  await request('tools/');
  assert.deepEqual(await read(),{total:2,today:2,page:1});
  now++;
  assert.deepEqual(await read(),{total:2,today:0,page:1});
  assert.deepEqual(await (await request()).json(),{total:3,today:1,page:2});
  assert.deepEqual(await read('pixel/'),{total:3,today:1,page:0});
});

test('seven Beijing calendar days distinguish unavailable history and zero days, with cumulative page counts',async t=>{
  const {request,read,db,env}=fixture();
  let now=Date.parse('2026-12-30T15:59:59.999Z');
  t.mock.method(Date,'now',()=>now);
  env.NOTE_PAGE_KEYS='notes/reopening/,notes/intro/';
  for(const page of ['home','notes/intro/','weiwo/','weiwo/','old/'])await request(page);
  now++;
  await request('home');
  now+=2*86400000;
  let map=await read('map');
  assert.equal(map.today,0);
  assert.deepEqual(map.daily,[
    {date:'2026-12-27',count:null},{date:'2026-12-28',count:null},{date:'2026-12-29',count:null},
    {date:'2026-12-30',count:5},{date:'2026-12-31',count:1},{date:'2027-01-01',count:0},
    {date:'2027-01-02',count:0}
  ]);
  await request('weiwo/');
  await request('friends/');
  await request('now/');
  map=await read('map');
  assert.equal(map.today,3);
  assert.equal(map.daily.at(-1).count,3);
  assert.deepEqual(map.pages,[
    {page:'weiwo/',count:3,today:1},{page:'home',count:2,today:0},
    {page:'friends/',count:1,today:1},{page:'notes/intro/',count:1,today:0},
    {page:'now/',count:1,today:1},{page:'old/',count:1,today:0}
  ]);
  assert.equal(map.pages.reduce((n,r)=>n+r.count,0),map.total);
  assert.equal(map.pages.reduce((n,r)=>n+r.today,0),map.today);
  assert.deepEqual(Object.keys(db.prepare('SELECT * FROM journal_view_days').get()),['day','hits']);
  env.NOTE_PAGE_KEYS='notes/reopening/';
  env.DB={...env.DB};
  now+=10*86400000;
  map=await read('map');
  assert.equal(map.total,9);
  assert.deepEqual(map.daily.map(r=>r.count),[0,0,0,0,0,0,0]);
  assert.doesNotMatch(JSON.stringify(map),/notes\/intro|192\.0\.2|Mozilla/);
});

test('pre-trend database keeps the last site day across midnight and a cold start, without estimating earlier days',async t=>{
  const {request,read,db,env}=fixture();
  let now=Date.parse('2026-12-27T15:59:59.999Z');
  t.mock.method(Date,'now',()=>now);
  for(const page of ['home','tools/','home'])await request(page,{cf:{country:'CN',city:'Jinan',regionCode:'SD'}});
  db.exec("DROP TABLE journal_view_days; UPDATE journal_views SET hits=hits+20 WHERE page IN ('','home')");
  env.DB={...env.DB};
  const old=await read('map');
  assert.equal(old.located,3);
  assert.equal(old.total,23);
  assert.deepEqual(old.daily.map(r=>r.count),[null,null,null,null,null,null,3]);
  assert.equal(db.prepare("SELECT name FROM sqlite_master WHERE name='journal_view_days'").get(),undefined);
  now++;
  await Promise.all([request('tools/'),request('home')]);
  env.DB={...env.DB};
  await request('weiwo/');
  const current=await read('map');
  assert.equal(current.total,26);
  assert.deepEqual(current.daily.map(r=>r.count),[null,null,null,null,null,3,3]);
  // An older request can arrive out of order, without resetting today's count.
  now--;
  await request('tools/');
  now++;
  assert.deepEqual((await read('map')).daily.map(r=>r.count),[null,null,null,null,null,4,3]);
});

test('same-day migration adds to the original daily counter and a failed daily write rolls back the whole visit',async t=>{
  const {request,read,db,env}=fixture();
  let now=Date.parse('2026-12-27T01:00:00Z');
  t.mock.method(Date,'now',()=>now);
  await request();
  db.exec('DROP TABLE journal_view_days');
  env.DB={...env.DB};
  await request();
  const expected=await read('map');
  db.exec("CREATE TRIGGER block BEFORE UPDATE ON journal_view_days BEGIN SELECT RAISE(ABORT,'private failure'); END");
  assert.equal((await request('weiwo/')).status,503);
  assert.deepEqual(await read('map'),expected);
  now+=86400000;
  assert.deepEqual((await read('map')).daily.map(r=>r.count),[null,null,null,null,null,2,0]);
});

test('parallel visits add up and a failed page update never leaves a site increment',async()=>{
  const {request,read,db}=fixture();
  await Promise.all(Array.from({length:24},(_,i)=>request(i%2?'tools/':'home')));
  assert.deepEqual(await read(),{total:24,today:24,page:12});
  db.exec("CREATE TRIGGER fail BEFORE UPDATE ON journal_views WHEN NEW.page='home' BEGIN SELECT RAISE(ABORT, 'private failure'); END");
  const failure=await request();
  assert.equal(failure.status,503);
  assert.doesNotMatch(await failure.text(),/private failure/);
  assert.deepEqual(await read(),{total:24,today:24,page:12});
});

test('only allowed origins and published keys, no extra query fields or payload',async()=>{
  const {request,read,limits}=fixture();
  for(const page of ['','notes/random/','tools/unknown/','/','HOME','home?x','old/../','404.html']){
    assert.equal(isTrackedPage(page),false);
    assert.equal((await request(page)).status,400);
  }
  for(const suffix of ['&views=home','&board=1','&owner=status','&topic=notes/site','&clear=1'])
    assert.equal((await request('home',{suffix})).status,400);
  for(const options of [{body:'{}'},{headers:{'Content-Length':'100'}},{headers:{Authorization:'Bearer invalid'}}])
    assert.equal((await request('home',options)).status,400);
  for(const options of [{origin:null},{origin:'https://bad.example'},{origin:null,method:'GET',base:backup}])
    assert.equal((await request('home',options)).status,403);
  assert.equal((await request('home',{method:'DELETE'})).status,405);
  assert.deepEqual(limits,[]);
  assert.deepEqual(await read(),zero);
});

test('a new post in the deployment manifest gets an independent counter',async()=>{
  const {env,request,read}=fixture();
  env.NOTE_PAGE_KEYS='notes/reopening/,notes/another-article/';
  assert.equal((await request('notes/another-article/')).status,200);
  assert.equal((await request('notes/another/')).status,400);
  assert.deepEqual(await read('notes/another-article/'),{total:1,today:1,page:1});
});

test('robots and preloads only read, independent rate limiter never spends the comment budget',async()=>{
  const {request,read,limits,env}=fixture();
  for(const headers of [{'User-Agent':'Googlebot/2.1'},{'User-Agent':'HeadlessChrome'},
    {'Sec-Purpose':'prefetch;prerender'},{Purpose:'preview'},{'X-Moz':'prefetch'}]){
    assert.deepEqual(await (await request('home',{headers})).json(),zero);
  }
  assert.deepEqual(limits,[]);
  await request();
  assert.deepEqual(limits,['visit:192.0.2.3']);
  env.VISIT_LIMIT={limit:async()=>({success:false})};
  const limited=await request();
  assert.equal(limited.status,429);
  assert.equal(limited.headers.get('Retry-After'),'60');
  assert.deepEqual(await read(),{total:1,today:1,page:1});
});

test('uninitialized and pre-map databases are read-only, legacy totals survive the first new visit',async()=>{
  const {db,request,read,limits}=fixture();
  const empty=await read('map');
  assert.deepEqual(geography(empty),{total:0,located:0,regions:[]});
  assert.deepEqual(empty.pages,[]);
  assert.equal(empty.today,0);
  assert.deepEqual(empty.daily.map(r=>r.count),[null,null,null,null,null,null,0]);
  assert.equal(db.prepare('SELECT count(*) AS n FROM sqlite_master').get().n,0);
  db.exec(`CREATE TABLE journal_views(page TEXT PRIMARY KEY NOT NULL,hits INTEGER NOT NULL,
    day INTEGER NOT NULL,daily INTEGER NOT NULL) WITHOUT ROWID;
    INSERT INTO journal_views VALUES ('',12,1,2),('home',4,1,1)`);
  const previous={country:'',region:'',city:'',count:12};
  assert.deepEqual(geography(await read('map')),{total:12,located:0,regions:[previous]});
  assert.deepEqual(await read(),{total:12,today:0,page:4});
  assert.equal(db.prepare("SELECT name FROM sqlite_master WHERE name='journal_view_places'").get(),undefined);
  assert.deepEqual(limits,[]);
  const visit=await request('home',{cf:{country:'CN',regionCode:'37',city:'Jinan'}});
  assert.deepEqual(await visit.json(),{total:13,today:1,page:5});
  assert.deepEqual(geography(await read('map')),{total:13,located:1,regions:[
    {country:'CN',region:'SD',city:'Jinan',count:1},previous]});
});

test('map normalizes Chinese regions, preserves overseas subdivisions and cities, and is global only',async()=>{
  const {db,request,read,env}=fixture();
  const cases=[
    ['CN','SD','Jinan'],['cn','CN-37','  Jinan  '],['CN',37,'Jinan'],
    ['CN','11','Beijing'],['CN','CN-BJ','Beijing'],['CN','HA','Zhengzhou'],
    ['CN','S00',''],['CN','81','Hong Kong'],['HK',null,'Hong Kong'],
    ['CN','MO','Macao'],['CN','71','Taipei'],['TW','TPE','Taipei'],
    ['BR','BR-SP','São Paulo'],['US','ca','San Francisco'],['DE','BE','Berlin'],
    ['JP','13','東京'],['FR',null,null]
  ];
  for(const [i,[country,regionCode,city]] of cases.entries()){
    const response=await request(i%2?'home':'visits/',{cf:{country,regionCode,city,
      latitude:'36.5',longitude:'117.5',postalCode:'123456',timezone:'Asia/Shanghai'}});
    assert.equal(response.status,200);
  }
  env.DB={...env.DB};
  const map=await read('map');
  assert.equal(map.total,cases.length);
  assert.equal(map.located,cases.length);
  const entries=map.regions.map(r=>[r.country,r.region,r.city,r.count]);
  assert.deepEqual(entries,[
    ['CN','SD','Jinan',3],['CN','BJ','Beijing',2],['HK','','Hong Kong',2],
    ['BR','SP','São Paulo',1],['CN','','',1],['CN','HA','Zhengzhou',1],['DE','BE','Berlin',1],
    ['FR','','',1],['JP','13','東京',1],['MO','','Macao',1],['TW','','Taipei',1],
    ['TW','TPE','Taipei',1],['US','CA','San Francisco',1]
  ]);
  const rows=db.prepare('SELECT * FROM journal_view_places').all();
  assert.deepEqual(Object.keys(rows[0]),['country','region','city','hits']);
  assert.doesNotMatch(JSON.stringify(rows),/123456|36\.5|117\.5|Asia\/Shanghai|192\.0\.2|Mozilla|home|visits/);
});

test('unknown geography is counted, untrusted headers and invalid fields are never stored',async()=>{
  const {db,request,read}=fixture();
  const headers={'CF-IPCountry':'CN','CF-IPCity':'Jinan','X-Forwarded-For':'203.0.113.7'};
  for(const country of [null,'XX','ZZ','T1','XYZ','EU','']){
    await request('home',{headers,cf:{country,regionCode:'SD',city:'Jinan'}});
  }
  await request('home',{headers});
  for(const city of ['192.0.2.5','<script>','unknown','a'.repeat(81),'abc@example.net']){
    await request('home',{cf:{country:'US',regionCode:'SECRET',city}});
  }
  assert.deepEqual(geography(await read('map')),{total:13,located:5,regions:[
    {country:'US',region:'',city:'',count:5},{country:'',region:'',city:'',count:8}]});
  assert.equal(db.prepare("SELECT hits FROM journal_view_places WHERE country=''").get().hits,8);
});

test('visits/ counts normally but map reads, mismatched queries, bots and prefetch do not increment',async()=>{
  const {read,request,limits}=fixture();
  const cf={country:'CN',regionCode:'SD',city:'Jinan'};
  assert.equal((await request('map',{cf})).status,405);
  assert.equal((await request('map',{method:'GET',suffix:'&views=home'})).status,400);
  assert.equal((await request('map',{method:'GET',suffix:'&topic=notes/home'})).status,400);
  assert.equal((await request('map',{method:'GET',origin:'https://bad.example'})).status,403);
  await request('visits/',{cf,headers:{'User-Agent':'Googlebot'}});
  await request('visits/',{cf,headers:{Purpose:'prefetch'}});
  await request('visits/',{cf:{...cf,botManagement:{verifiedBot:true}}});
  assert.deepEqual(geography(await read('map')),{total:0,located:0,regions:[]});
  assert.deepEqual(limits,[]);
  assert.deepEqual(await (await request('visits/',{cf})).json(),{total:1,today:1,page:1});
  const secondary=await request('map',{method:'GET',base:backup});
  assert.deepEqual(await secondary.json(),await read('map'));
  assert.deepEqual(await read('visits/'),{total:1,today:1,page:1});
  assert.equal(limits.length,1);
});

test('atomic batch rolls back both site and page on geo failure and does not expose DB details',async()=>{
  const {request,db,read}=fixture();
  const cf={country:'US',regionCode:'TX',city:'Austin'};
  await Promise.all(Array.from({length:20},(_,i)=>request(i%2?'tools/':'home',{cf})));
  const expected=await read('map');
  assert.deepEqual(geography(expected),{total:20,located:20,regions:[{country:'US',region:'TX',city:'Austin',count:20}]});
  db.exec("CREATE TRIGGER block BEFORE UPDATE ON journal_view_places BEGIN SELECT RAISE(ABORT,'internal fault'); END");
  const failure=await request('home',{cf});
  assert.equal(failure.status,503);
  assert.doesNotMatch(await failure.text(),/internal fault/);
  assert.deepEqual(await read('map'),expected);
  assert.deepEqual(await read('home'),{total:20,today:20,page:10});
  db.exec("DROP TRIGGER block;UPDATE journal_view_places SET hits=21");
  assert.equal((await request('map',{method:'GET'})).status,503);
});

test('large maps keep more than 100 cities and preserve country and regional totals beyond the detail cap',async()=>{
  const {request,db,read}=fixture();
  await request('home',{cf:{country:'CN',regionCode:'SD',city:'Jinan'}});
  const insert=db.prepare("INSERT INTO journal_view_places VALUES ('US','CA',?,1)");
  for(let n=0;n<2100;n++)insert.run('City '+n);
  db.exec("UPDATE journal_views SET hits=2101 WHERE page=''");
  const {total,located,regions}=await read('map');
  assert.equal(total,2101);
  assert.equal(located,total);
  assert.equal(regions.filter(r=>r.city).length,2048);
  assert.equal(regions.filter(r=>r.region==='CA').reduce((sum,r)=>sum+r.count,0),2100);
  assert.equal(regions.find(r=>r.region==='CA'&&!r.city).count,53);
});

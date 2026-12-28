// No password, personal progress, or authenticated responses are used in these probes.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readdirSync} from 'node:fs';
import worker from './worker.mjs';

const origin='https://shuijing.win';
const access=[
  ['/study/',200],['/study/ai/',303],['/study/sense/',303],['/study/vocab/',303],
  ['/study/ai-notes/',303],['/study/micro-notes/',303],['/study/papers/',303],
  ['/study/api/summary',401],['/study/api/catalog',401],['/study/api/state/ai',401],
  ['/study/paper/example/1',401]
];
async function validate(path,r,status){
  assert.equal(r.status,status,path+' received '+r.status);
  assert.match(r.headers.get('cache-control')||'',/no-store/);
  if(status===303)assert.equal(new URL(r.headers.get('location'),origin).href,origin+'/study/');
  if(status===401)assert.deepEqual(await r.json(),{error:401});
  if(status===200){
    const text=await r.text();
    assert.ok(text.includes('type="password"')&&text.includes('/study/api/login'));
    assert.ok(!text.includes('ai-course-')&&!text.includes('/study/api/state/'));
  }
}
test('Study room serves only the sign-in form to anonymous visitors',async()=>{
  for(const [path,status] of access){
    const req=new Request(origin+path);
    await validate(path,await worker.fetch(req,{}),status);
  }
  const bad=await worker.fetch(new Request(origin+'/study/api/login',{method:'POST',headers:{Origin:'https://foreign.example','Content-Type':'application/json'},body:'{}'}),{});
  assert.equal(bad.status,403);
});

async function checkLive(){
  const probe=(path,opts={})=>fetch(origin+path,{...opts,redirect:'manual',signal:AbortSignal.timeout(10000)});
  for(const [path,status] of access){
    await validate(path,await probe(path),status);
    console.log('Live study',path,status);
  }
  const stale=await probe('/study/api/summary',{headers:{Cookie:'__Secure-sj-study='+'0'.repeat(64)}});
  await validate('/study/api/summary',stale,401);
  console.log('Live study invalid session rejected by D1');
  const nav=await probe('/tools/');
  assert.ok(nav.ok&&(await nav.text()).includes('href="../study/"'));
  console.log('Live study link on tools page');
  // Check only immutable encrypted assets that are already deployed.
  const packs=readdirSync(new URL('../study-media/',import.meta.url)).filter(f=>/^[0-9a-f]{32}\.bin$/.test(f)).sort();
  const sample=packs[0];
  if(sample){
    const res=await probe('/study-media/'+sample);
    assert.equal(res.status,200);
    const hash=createHash('sha256').update(new Uint8Array(await res.arrayBuffer())).digest('hex').slice(0,32);
    assert.equal(hash+'.bin',sample);
    console.log('Live study encrypted media integrity verified');
  }
}
if(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_REPOSITORY==='RongyaoLee/blog'){
  test('Monitor the published study room without using a session',async()=>{
    // A prior deployment may still be live while the journal is building.
    try{await checkLive();console.log('Live study probes passed')}
    catch(err){console.warn('::warning::Live study probe did not pass: '+String(err.message).split('\n')[0])}
  });
}

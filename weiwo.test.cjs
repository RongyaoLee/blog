// Exercise the shipped renderer, including the generated catalogue and visibility rules.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const base=read('pixels.js'),club=read('weiwo.js');
const full=base.replace('/* @weiwo */',()=>club);
const scenes=vm.runInNewContext(full.split('const still=matchMedia')[0]+'return scenes;})();');
const keys=fs.readdirSync(__dirname).filter(p=>/^\d{4}-\d\d-\d\d-.*\.md$/.test(p)&&read(p).split('\n').slice(0,4).some(l=>l.includes('· 唯我学社'))).map(p=>p.slice(11,-3).replaceAll('-','_'));
assert.ok(keys.length>=27);
const rendered=new Set();
for(const key of keys){
  assert.equal(typeof scenes[key],'function',key);
  const frames=new Set();
  const buf=new Uint32Array(128*96);
  let ink;
  const ctx={
    set fillStyle(c) {
      if(!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c))throw Error(key+' '+c);
      ink=parseInt(c.slice(1),16);
    },
    fillRect(x,y,w,h){
      if(!Number.isInteger(x)||!Number.isInteger(y)||!Number.isInteger(w)||!Number.isInteger(h))throw Error(key+' invalid rect');
      if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}
      const l=Math.max(0,x),r=Math.min(128,x+w);
      if(l>=r)return;
      for(let i=Math.max(0,y);i<Math.min(96,y+h);i++)buf.fill(ink,128*i+l,128*i+r);
    }
  };
  for(let i=0;i<=192;i++){
    buf.fill(0);
    scenes[key](ctx,i/12);
    const hash=require('node:zlib').crc32(buf);
    if(!i)rendered.add(hash);
    frames.add(hash);
  }
  assert.ok(frames.size>=8,key+' looks still');
}
assert.equal(rendered.size,keys.length);
const canvas={dataset:{scene:keys[0]},width:128,parentElement:{classList:{add(){}}},getContext(){return {fillRect(){draws++}}}};
let draws=0,observe;
vm.runInNewContext(full,{
  document:{querySelectorAll:()=>[canvas],addEventListener(){}},window:{IntersectionObserver:true},
  matchMedia:()=>({matches:true,addEventListener(){}}),IntersectionObserver:class{constructor(cb){observe=cb}observe(){}},
  performance:{now:()=>0},clearTimeout(){},setTimeout(){throw Error('timer under reduced motion')}
});
assert.equal(draws,0);
observe([{target:canvas,isIntersecting:true}]);
assert.ok(draws>0);
const before=draws;
observe([{target:canvas,isIntersecting:false}]);
observe([{target:canvas,isIntersecting:true}]);
assert.equal(draws,before);
console.log('PASS',keys.length,'unique animations,',keys.length*193,'frames, reduced motion and offscreen pause');

// node comments-boot.test.cjs [path/to/built/site] — no dependencies or network.
// comments/ui.test.cjs covers the widget after handoff, including thread reads.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const read = p => fs.readFileSync(p,'utf8').replace(/\r\n?/g,'\n');
const boot = read(path.join(__dirname,'comments-boot.js'));

function fixture(hash='',observe=true,bundle='../../comments-ab123def.js') {
  const window=new EventTarget(), document=new EventTarget();
  const location=window.location=new URL('https://example.test/notes/sample/'+hash);
  const events=[],scripts=[],timers=new Set();
  function element(tag) {
    return Object.assign(new EventTarget(),{
      tag,hidden:true,textContent:'',dataset:{},style:{},
      setAttribute(name,value){this[name]=value},
      scrollIntoView(opts){events.push([tag,opts])},
      remove(){this.removed=true},
      click(){this.onclick?.()},
      append(){},replaceChildren(){}
    });
  }
  const section=element('section'),form=element('form'),status=element('small'),retry=element('button');
  section.querySelector=s=>({form,'.sj-loading':status,'.sj-load-retry':retry})[s];
  document.querySelector=s=>s==='#comments'?section:null;
  document.currentScript={dataset:{bundle}};
  document.createElement=element;
  document.head={append(script){
    assert.equal(script.tag,'script');
    assert.equal(new URL(script.src,location).href,'https://example.test/comments-ab123def.js');
    scripts.push(script);
  }};
  let observer;
  if(observe)window.IntersectionObserver=class {
    constructor(callback,options){Object.assign(this,{callback,options});observer=this;}
    observe(el){assert.equal(el,section);this.active=true;}
    disconnect(){this.active=false;}
  };
  function emit(name){window.dispatchEvent(new Event(name));}
  function change(fragment){location.hash=fragment;emit('hashchange');}
  vm.runInNewContext(boot,{
    window,document,location,URL,IntersectionObserver:window.IntersectionObserver,
    setTimeout(fn,delay){const timer={fn,delay};timers.add(timer);return timer;},
    clearTimeout(timer){timers.delete(timer);}
  },{filename:'comments-boot.js'});
  // Deferred callbacks cannot rely on document.currentScript still being set.
  document.currentScript=null;
  return {window,observer,scripts,retry,status,form,section,events,timers,emit,change,
    intersect(visible){observer.callback([{target:section,isIntersecting:visible}]);},
    finish(started=true){form.hidden=!started;scripts.at(-1).onload();},
    fail(){scripts.at(-1).onerror();}
  };
}

{
  const p=fixture();
  assert.ok(p.observer.active);
  assert.ok(parseInt(p.observer.options.rootMargin)>230,'bundle requested before thread reads');
  p.intersect(false);p.change('#header');p.emit('online');
  assert.equal(p.scripts.length,0);
  p.intersect(true);
  assert.ok(!p.observer.active&&!p.status.hidden&&p.retry.hidden&&p.form.hidden);
  p.intersect(true);p.change('#comments');p.change('#comment-24');p.emit('online');
  assert.equal(p.scripts.length,1,'slow downloads must not trigger duplicate widget execution');
  p.finish();
  assert.ok(p.status.hidden&&p.retry.hidden&&!p.form.hidden);
  p.intersect(true);p.change('#comment-1');p.emit('online');
  assert.equal(p.scripts.length,1);
}
for(const [hash,observe] of [['#comments',true],['#comment-18',true],['',false]]){
  const p=fixture(hash,observe);
  assert.equal(p.scripts.length,1,'direct fragment or no IntersectionObserver');
  p.finish();
  assert.ok(p.status.hidden&&!p.form.hidden);
}
for(const hash of ['#comments','#comment-23']){
  const p=fixture('#section');
  for(const fragment of ['#comment','#comments-extra','#comment-42/','#comment-abc'])p.change(fragment);
  assert.equal(p.scripts.length,0);
  p.change(hash);
  assert.equal(p.scripts.length,1);
  p.fail();
  assert.ok(p.scripts[0].removed&&!p.status.hidden&&!p.retry.hidden&&p.form.hidden);
  p.retry.click();p.retry.click();p.emit('online');
  assert.equal(p.scripts.length,2,'manual retry and online event coalesce');
  assert.ok(p.retry.hidden);
  p.fail();p.emit('online');
  assert.equal(p.scripts.length,3);
  p.finish();p.emit('online');
  assert.ok(p.status.hidden&&p.retry.hidden&&!p.form.hidden);
  assert.equal(p.scripts.length,3);
}
{
  const p=fixture('#comments');
  p.finish(false); // Browser load event, but the widget did not initialize.
  assert.ok(!p.status.hidden&&p.form.hidden);
  assert.match(p.status.textContent,/重试|刷新|失败/);
}
console.log('PASS comment boot: viewport, deep links, fallback, retry, recovery, single execution');

// Optional integration check against the generated HTML, including Windows CRLF.
if(process.argv[2]&&!/\.[cm]?js$/i.test(process.argv[2])){
  const dir=path.resolve(process.argv[2]);
  const pages=fs.readdirSync(dir,{recursive:true}).filter(file=>file.endsWith('.html'));
  const checked=[];
  for(const file of pages){
    const html=read(path.join(dir,file));
    const loaders=[...html.matchAll(/<script\b[^>]*data-bundle="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)];
    const widget=html.includes('id="comments" class="comments" data-topic=');
    assert.equal(loaders.length,Number(widget),file);
    assert.ok(!/<script[^>]+src="[^"]*\/comments(?:-\w+)?\.js"/.test(html),'eager script in '+file);
    if(!widget)continue;
    assert.ok(!file.startsWith('old'+path.sep));
    const [tag,src,inline]=loaders[0];
    assert.equal(inline,boot,file+' boot source');
    assert.ok(html.indexOf('class="sj-load-retry"')<html.indexOf(tag));
    assert.match(html,/class="sj-loading"[^>]*hidden/);
    assert.match(html,/class="sj-load-retry"[^>]*hidden/);
    assert.match(html,/<form hidden>/);
    const csp=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
    const scripts=csp.match(/script-src ([^;]+)/)[1].split(/\s+/);
    const digest=createHash('sha256').update(inline).digest('base64');
    assert.ok(scripts.includes("'sha256-"+digest+"'")&&scripts.includes("'self'"),file+' script CSP');
    assert.ok(!scripts.includes("'unsafe-inline'"));
    const url=new URL(src,'https://example.test/'+file.split(path.sep).join('/'));
    assert.equal(url.origin,'https://example.test');
    assert.match(url.pathname,/^\/comments-[a-f0-9]{8}\.js$/);
    const asset=path.resolve(dir,path.dirname(file),src);
    assert.equal(path.dirname(asset),dir);
    assert.equal(read(asset),read(path.join(__dirname,'comments.js')));
    checked.push(file.split(path.sep).join('/'));
  }
  for(const file of ['index.html','tools/quicktype/index.html','tools/zhixu/index.html','friends/index.html','notes/reopening/index.html'])assert.ok(checked.includes(file),file);
  console.log('PASS inline script CSP and versioned same-origin widget for '+checked.length+' pages');
}

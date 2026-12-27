// Standalone checks for journal.js's reader and image controls.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/journal.js','utf8');
const code=source.split('// Top reading progress bar')[1].split('// Pixel Clap')[0];
class El {
  constructor(tag){
    Object.assign(this,{tag,style:{},attrs:{},dataset:{},children:[],listeners:{},parts:{},clientWidth:350,
      clientHeight:600,classList:{toggle(){},remove(){},add(){}},naturalWidth:1000,naturalHeight:3000,complete:true});
  }
  set innerHTML(s){
    for(const [,name] of s.matchAll(/(sj-lb-[a-z]+)/g))this.parts['.'+name]=new El('part');
    this.buttons=['−','100%','+'].map(()=>new El('button'));
    if(this.parts['.sj-lb-scale'])this.parts['.sj-lb-scale'].buttons=this.buttons;
  }
  closest(){return null}
  focus(options){assert.equal(options.preventScroll,true);this.focused=true}
  scrollIntoView(options){this.scrolled=options}
  querySelector(sel){return this.parts[sel]||null}
  querySelectorAll(sel){assert.equal(sel,'button');return this.buttons}
  getBoundingClientRect(){return this.rect||{left:0,top:0,width:350,height:600}}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(name,fn){this.listeners[name]=fn}
  append(el){this.children.push(el)}
  prepend(el){this.children.unshift(el)}
  emit(type,props={}){this.listeners[type]({type,button:0,timeStamp:10,preventDefault(){},...props})}
  showModal(){this.open=true}
  close(){this.open=false; this.emit('close')}
  setPointerCapture(){}
}
function check(prose) {
  const root={clientWidth:1180},body=new El('body'),reading=new El('article'),last=new El('div'),window=new El('window');
  const images=[new El('img'),new El('img')];
  images.forEach((im,i)=>{im.src='photo-'+i;im.alt='插图'});
  window.innerHeight=800;
  reading.parts[prose?'.prose':'.sj-clap-wrap, .comments']=last;
  function scroll(offset) {
    reading.rect={top:100-offset,bottom:5000-offset,right:1080};
    last.rect={top:(prose?250:2100)-offset,bottom:(prose?2100:2500)-offset};
  }
  scroll(0);
  let fn;
  const document={body,createElement:t=>new El(t),querySelectorAll:()=>images};
  vm.runInNewContext('// Top reading progress bar'+code,{
    document,
    window,root,$:()=>reading,reduced:{matches:true},requestAnimationFrame:cb=>{fn=cb;return 1}
  });
  const progress=body.children[0].children[0];
  for (const [offset,value] of [[0,0],[700,.5],[1300,1],[3800,1]]){
    scroll(offset);window.emit('scroll');fn();
    assert.equal(progress.style.transform,'scaleX('+value.toFixed(4)+')');
  }
  assert.equal(body.children[1].hidden,false);
  root.clientWidth=1100;window.emit('resize');fn();
  assert.equal(body.children[1].hidden,true);
  // No permanent overlap on a narrow screen. Only deliberate reverse scrolling
  // exposes the control, and navigating to a fragment hides it again.
  scroll(0);window.emit('pageshow');fn();
  for(const [offset,hidden] of [[1300,true],[1270,true],[1230,false],[1227,false],[1280,true]]){
    scroll(offset);window.emit('scroll');fn();
    assert.equal(body.children[1].hidden,hidden,'scroll at '+offset);
  }
  scroll(1150);window.emit('hashchange');fn();
  assert.equal(body.children[1].hidden,true);
  images[0].emit('click');
  const lb=body.children.at(-1),p=s=>lb.parts['.sj-lb-'+s],stage=p('stage'),image=p('img');
  const [minus,fit,plus]=lb.buttons;
  assert.equal(image.src,'photo-0');
  assert.equal(fit.textContent,'100%');assert.equal(minus.disabled,true);
  plus.onclick();assert.equal(fit.textContent,'160%');
  const send=(type,id,x,y,timeStamp=100)=>stage.emit('pointer'+type,{pointerId:id,clientX:x,clientY:y,timeStamp});
  send('down',1,110,300);send('move',1,110,425);send('up',1,110,425);
  assert.match(image.style.transform,/125px/);
  lb.emit('keydown',{key:'ArrowLeft'});assert.equal(image.src,'photo-0');
  lb.emit('keydown',{key:'ArrowLeft',shiftKey:true});assert.equal(image.src,'photo-1');
  assert.equal(fit.textContent,'100%');
  send('down',1,100,150);send('down',2,200,150);send('move',2,300,150);
  assert.equal(fit.textContent,'200%');
  send('move',2,200,150);send('up',2,200,150);send('up',1,8,150);
  assert.equal(image.src,'photo-1');
  send('down',1,270,80);send('move',1,192,86);send('up',1,192,86);
  assert.equal(image.src,'photo-0');
  send('down',1,270,80);send('move',1,192,380);send('up',1,192,380);
  assert.equal(image.src,'photo-0');
  for(const t of [100,300]){send('down',1,170,300,t);send('up',1,170,300,t)}
  assert.equal(fit.textContent,'200%');
  lb.emit('keydown',{key:'0'});assert.equal(fit.textContent,'100%');
  p('next').onclick();assert.equal(image.src,'photo-1');p('prev').onclick();assert.equal(image.src,'photo-0');
  p('close').onclick();assert.equal(lb.open,false);
  assert.ok(images.every(img=>!img.focused&&!img.scrolled),'returning to the original image leaves the page still');
  images[0].emit('click');
  p('close').onclick();
  assert.ok(!images[0].scrolled,'simply closing must not scroll');
  images[0].emit('click');p('next').onclick();p('close').onclick();
  assert.equal(images[1].focused,true);assert.equal(images[1].scrolled.block,'center');
  images[0].rect={height:1300};
  images[1].emit('click');p('prev').onclick();
  document.activeElement={closest:()=>true};
  p('close').onclick();assert.ok(!images[0].scrolled,'leave focused inputs alone');
  document.activeElement=null;
  images[1].emit('click');p('prev').onclick();p('close').onclick();
  assert.equal(images[0].scrolled.block,'start');
  assert.equal(images[0].scrolled.behavior,'instant');
}
check(true);check(false);console.log('PASS article and tool reading boundaries, gutter, zoom, pinch, drag, swipe, arrows and closing');

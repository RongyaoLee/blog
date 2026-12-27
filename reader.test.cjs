// Run with node reader.test.cjs. No browser or network required.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname+'/reader.js', 'utf8');
class Element {
  constructor(tag, text='') {
    this.tag=tag; this.textContent=text; this.children=[]; this.events={};
    this.classList=new Set();
  }
  matches(selector){return selector.split(',').includes(this.tag)}
  hasAttribute(key){return key==='tabindex' && this.tabIndex!==undefined}
  get childElementCount(){return this.children.length}
  get firstElementChild(){return this.children[0]}
  append(...children){this.children.push(...children);for(const child of children)child.parent=this}
  before(node){this.tools=node;node.isConnected=true;node.prose=this}
  remove(){
    if(this.parent)this.parent.children.splice(this.parent.children.indexOf(this),1);
    if(this.prose)this.prose.tools=undefined;
    this.isConnected=false;
  }
  focus(options){assert.ok(options.preventScroll); this.focused=true}
  addEventListener(name, fn){this.events[name]=fn}
  getBoundingClientRect(){return this.rect}
}
function open({parts=[], pictures=0, hash='', record=null, blocked=false, noArticle=false}={}){
  const prose=new Element('div'), document=new Element('document'), window=new Element('window');
  const photos=Array.from({length:pictures},()=>new Element('img'));
  photos.forEach(photo=>{photo.tabIndex=0});
  const blocks=parts.map(p=>typeof p==='string'?new Element('p',p):p);
  prose.append(...blocks);
  prose.textContent=blocks.map(n=>n.textContent).join('\n');
  prose.querySelectorAll=selector=>{assert.equal(selector,'img'); return photos};
  document.querySelector=selector=>{
    assert.match(selector,/article\.reading\[data-progress\]:not\(\.tool-detail\) > \.prose/);
    return noArticle?null:prose;
  };
  document.createElement=tag=>new Element(tag);
  window.innerHeight=600;
  window.scrollBy=options=>{window.jump=options.top; assert.equal(options.behavior,'instant')};
  const check=key=>{assert.equal(key,'sj-read:/notes/example/'); if(blocked) throw Error('denied')};
  const storage={
    getItem(key){check(key);return record},
    setItem(key,data){check(key);record=data},
    removeItem(key){check(key);record=null}
  };
  vm.runInNewContext(source,{document,window,location:{pathname:'/notes/example/',hash},localStorage:storage});
  function layout(top,h=400){
    const box=(top,height)=>({top,height,bottom:top+height});
    prose.rect=box(top,h*blocks.length);
    blocks.forEach((el,i)=>{el.rect=box(top+h*i,h)});
  }
  return {document, window, blocks, photos, layout, read:()=>record,
    get controls(){return prose.tools?.children??[]},
    get button(){return this.controls.find(n=>n.tag==='button')},
    get links(){return this.controls.find(n=>n.tag==='details')?.children[1].children},
    change(value,key='sj-read:/notes/example/'){record=value;window.events.storage({key})}};
}

assert.equal(open({parts:['短文']}).controls.length,0);
assert.equal(open({noArticle:true}).controls.length,0);
const title=new Element('h2','地理'); title.id='geo';
const bold=new Element('p','原子模型');bold.append(new Element('strong','原子模型'));
const chapters=open({parts:[title,'正文',bold,'Part 2：人文地理','Q.需要多久？A.三天','1、休息。今天','1.2倍']});
assert.deepEqual(chapters.links.map(a=>a.textContent),['地理','原子模型','Part 2：人文地理','需要多久？','1、休息']);
assert.deepEqual(chapters.links.map(a=>a.href),['#geo','#part-2','#part-3','#part-4','#part-5']);
const gallery=open({parts:['试卷'],pictures:6,blocked:true});
assert.equal(gallery.links[5].href,'#fig-6');
assert.equal(gallery.photos[5].tabIndex,0);
const parts=['Part 1：导言','甲','乙','丙','Part 2：小结','丁'];
const page=open({parts});
page.layout(-900);
page.document.hidden=true;
page.document.events.visibilitychange();
const record=page.read();
assert.deepEqual(JSON.parse(record),{rev:'6-20',index:2,at:0.25,percent:50});
page.window.events.pageshow({persisted:false});
assert.equal(page.button,undefined);
page.window.events.pageshow({persisted:true});
assert.equal(page.button.textContent,'继续阅读 · 50%');
assert.equal(page.window.jump,undefined);
const firstButton=page.button;
const other=JSON.stringify({...JSON.parse(record),index:3,at:.5,percent:78});
page.change(other,'sj-read:/notes/other/');
assert.equal(page.button.textContent,'继续阅读 · 50%');
page.change(other);
assert.equal(page.button,firstButton);
assert.equal(page.button.textContent,'继续阅读 · 78%');
assert.equal(page.window.jump,undefined);
page.button.onclick();
assert.equal(page.window.jump,-900+3*400+200-24);
page.change(null,null);
assert.equal(page.button,undefined);
assert.equal(page.links.length,2);
const noChapters=open({parts:['长文'.repeat(330)]});
noChapters.layout(-800,2400);
noChapters.window.events.pagehide();
noChapters.window.events.pageshow({persisted:true});
assert.equal(noChapters.button.textContent,'继续阅读 · 44%');
noChapters.change(null);
assert.equal(noChapters.controls.length,0);
const revisit=open({parts,record});
assert.equal(revisit.window.jump,undefined);
assert.equal(revisit.button.textContent,'继续阅读 · 50%');
revisit.layout(300,500);
revisit.window.events.pagehide();
assert.equal(revisit.read(),record);
revisit.button.onclick();
assert.equal(revisit.window.jump,300+2*500+125-24);
assert.equal(revisit.blocks[2].focused,true);
revisit.layout(-1800);
revisit.window.events.pagehide();
assert.equal(revisit.read(),null);
revisit.window.events.pageshow({persisted:true});
assert.equal(revisit.button,undefined);
for(const hash of ['#part-2','#fig-3','#comments','#comment-11']){
  const linked=open({parts,record,hash});
  linked.change(other);
  linked.window.events.pageshow({persisted:true});
  assert.equal(linked.button,undefined);
  assert.equal(linked.window.jump,undefined);
}
for(const hash of ['#comments','#comment-702']){
  const deep=open({parts,record,hash});
  assert.equal(deep.button,undefined);
  deep.layout(-3100);
  deep.window.events.pagehide();
  assert.equal(deep.read(),record);
}
assert.equal(open({parts,record:'malformed'}).button,undefined);
assert.equal(open({parts:[...parts,'新增'],record}).button,undefined);
assert.equal(open({parts,record:record.replace('"index":2','"index":99')}).button,undefined);
const denied=open({parts,blocked:true});
denied.layout(-900);
denied.window.events.pagehide();
assert.ok(denied.links.length);
console.log('PASS article outlines, image anchors, local resume after resizing, comment links, unavailable storage and stale positions');

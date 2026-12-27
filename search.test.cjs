// Run with node search.test.cjs, no DOM library or network required.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const source = fs.readFileSync(__dirname+'/journal.js','utf8');
const begin = source.indexOf("const dialog = $('#search')");
const end = source.indexOf('  });',source.indexOf('e.preventDefault();open();',begin));
assert.ok(begin>=0 && end>begin,'Missing search module');
class El extends EventTarget {
  constructor(tag){super();this.tag=tag;this.children=[];this.textContent='';this.style={setProperty:(key,val)=>this.style[key]=val}}
  setAttribute(key,val){this[key]=val}
  get firstElementChild(){return this.children[0]}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=nodes}
  showModal(){this.open=true}
  focus(){focused=this}
  click(){clicked=this;this.onclick?.()}
  remove(){}
}
const tags=Object.fromEntries(['#search','#query','.hits','.hint','#find','#close'].map(k=>[k,new El(k)]));
const $=k=>tags[k],query=$('#query'),hits=$('.hits');
const document=Object.assign(new El('doc'),{
  body:{dataset:{root:'../../'}},currentScript:{dataset:{index:'search.js'}},
  head:new El('head'),createElement:t=>new El(t)
});
const window={visualViewport:Object.assign(new El('viewport'),{height:400,offsetTop:15})};
let focused, clicked;
vm.runInNewContext(source.slice(begin,end+5),{window,document,$});
$('#find').click();
assert.equal(focused,query);
assert.equal($('#search').style['--search-vh'],'400px');
assert.equal(document.head.firstElementChild.src,'search.js');
document.head.firstElementChild.onerror();
assert.equal(hits.firstElementChild.textContent,'重新加载');
hits.firstElementChild.click();
window.journalData=[
  {title:'化学竞赛',cat:'唯我学社',url:'notes/chem/',text:'物理竞赛也考光学。'},
  {title:'物理竞赛',cat:'唯我学社',url:'notes/physics/',date:'2023-01-01',text:'**几何光学**含反射。![插图](/mp-media/a.webp)'},
  {title:'ＱuickType',cat:'工具',url:'tools/quicktype/',text:'QuickType '+'打字 '.repeat(34)+'Windows 录入',summary:'快速打字'},
  {title:'<script>仅作文本</script>',cat:'旧博客',url:'old/post/测试/',text:'旧文章'},
  {title:'外部',url:'https://invalid.example/'},
  {title:'无效',url:'../outside/'}
];
document.head.children.at(-1).onload();
assert.equal(hits.children.length,4);
const search=s=>{query.value=s;query.dispatchEvent(new Event('input'))};
search('物理 光学');
assert.equal(hits.children.length,2);
const first=hits.firstElementChild;
assert.equal(first.href,'../../notes/physics/');
assert.equal(first.children[0].firstElementChild.tag,'mark');
assert.equal(first.children[0].firstElementChild.textContent,'物理');
assert.equal(first.children[2].children.find(x=>x.tag==='mark').textContent,'光学');
assert.equal(first.children[1].firstElementChild,'唯我学社 · 2023-01-01');
const key=(key,item)=>item.dispatchEvent(Object.assign(new Event('keydown'),{key}));
query.dispatchEvent(new Event('compositionstart'));
clicked=null;search('快');key('Enter',query);
assert.equal(clicked,null);assert.equal(hits.firstElementChild,first);
query.dispatchEvent(new Event('compositionend'));
assert.equal(hits.firstElementChild.href,'../../tools/quicktype/');
search('quickTYPE　ｗｉｎｄｏｗｓ');
assert.equal(hits.firstElementChild.children[0].firstElementChild.textContent,'ＱuickType');
assert.equal(hits.firstElementChild.children[2].children.find(x=>x.tag==='mark').textContent,'Windows');
key('ArrowDown',query);assert.equal(focused,hits.firstElementChild);
// Node's EventTarget does not bubble events from children.
key('ArrowUp',hits);assert.equal(focused,query);
key('Enter',query);assert.equal(clicked,hits.firstElementChild);
search('mp-media');assert.equal(hits.children.length,0);
search('旧博客');assert.equal(hits.children.length,1);
assert.equal(hits.firstElementChild.children[0].firstElementChild,'<script>仅作文本</script>');
console.log('PASS search ranking, excerpts, IME, keyboard, mobile viewport, retry and local links');

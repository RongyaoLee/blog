// Exercise the shipped shelf script offline. No real clipboard, storage or network.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/shelf.js','utf8');
const url='https://example.org/tools/quicktype/';
const key='sj:save:tools/quicktype/';
const entries=[
  ['tools/quicktype/','QuickType · 快速打字','工具','','2026-12-24'],
  ['notes/one/','学期总结','随笔','','2026-12-22'],
  ['notes/problem/','每日好题｜几道数化杂题','唯我学社','数学 化学','2024-05-02'],
  ['old/post/','新年祝词','旧博客','','2023-01-01']
];

function fixture({article=false,store=new Map(),query='',disabled=false,denyCopy=false}={}){
  let active,copied;
  function node(props={}){
    const attrs={},listeners={};
    return {
      hidden:false,value:'',textContent:'',children:{},dataset:{},
      querySelector(k){return this.children[k]??null},
      querySelectorAll(k){return this.children[k]??[]},
      addEventListener(t,fn){listeners[t]=fn},
      emit(t,event={}){listeners[t](event)},
      getAttribute(k){return attrs[k]??null},
      setAttribute(k,v){attrs[k]=String(v)},
      closest(k){for(let n=this;n;n=n.parentElement)if(k==='[hidden]'&&n.hidden)return n;return null},
      focus(){active=this},select(){this.selected=true},matches(){return false},
      ...props
    };
  }
  const fields={},get=k=>fields[k],window=node();
  const notice=fields['#save-notice']=node({hidden:true,children:{span:node(),a:node()}});
  const buttons=[],groups=[],rows=[];
  for(const [path,title,category,topics,dateTime] of entries.slice(0,article?1:entries.length)){
    const button=node({hidden:true,dataset:{save:path},children:{span:node()}});
    buttons.push(button);
    if(article)continue;
    const year=dateTime.slice(0,4);
    if(groups.at(-1)?.dataset.year!==year)groups.push(node({dataset:{year},children:{small:node(),'[data-category]':[]}}));
    const group=groups.at(-1),row=node({parentElement:group,dataset:{category,topics},
      children:{time:node({dateTime}),h3:node({textContent:title}),'[data-save]':button}});
    button.parentElement=row;
    group.children['[data-category]'].push(row);
    rows.push(row);
  }
  if(article){
    fields['link[rel="canonical"]']=node({href:url});
    fields['#manual-url']=node({hidden:true});
    fields['#copy-url']=node({hidden:true});
  }else{
    for(const id of ['shelf','archive-query','archive-kind','only-saved','matches','archive-empty',
                     'empty-reason','archive-footnote','old-entrance','reset-archive','archive-tools']){
      fields['#'+id]=node();
    }
    get('#archive-tools').hidden=true;
    get('#only-saved').children.span=node();
    const kinds=['',...new Set(entries.map(entry=>entry[2]))];
    Object.defineProperty(get('#archive-kind'),'value',{
      get(){return kinds[this.selectedIndex]??''},
      set(value){this.selectedIndex=kinds.indexOf(value)}
    });
  }
  const document={querySelector:get,querySelectorAll:k=>({'[data-year]':groups,'[data-save]':buttons}[k]||[])};
  const location={href:(article?url:'https://example.org/archive/')+query};
  const history={state:{index:9},replaceState(state,_,next){this.state=state;location.href=String(next)}};
  const navigator={clipboard:{async writeText(s){if(denyCopy)throw Error('Unavailable');copied=s}}};
  function access(){if(disabled)throw Error('Blocked storage');return store}
  const localStorage={getItem:k=>access().get(k)??null,setItem:(k,v)=>access().set(k,v),removeItem:k=>access().delete(k)};
  vm.runInNewContext(source,{window,document,localStorage,location,history,navigator,URL,
    setTimeout:()=>1,clearTimeout:()=>{}});
  function check(expected){
    assert.deepEqual(rows.flatMap((row,i)=>row.hidden?[]:[i]),expected);
    assert.equal(get('#matches').textContent,expected.length+' 篇');
    assert.equal(get('#archive-empty').hidden,expected.length>0);
    for(const group of groups){
      const size=group.children['[data-category]'].filter(row=>!row.hidden).length;
      assert.equal(group.hidden,size===0);
      assert.equal(group.children.small.textContent,size+' 篇');
    }
  }
  function search(q){get('#archive-query').value=q;get('#archive-query').oninput()}
  function select(k){get('#archive-kind').value=k;get('#archive-kind').onchange()}
  return {get,store,window,buttons,location,history,check,search,select,notice,
    active:()=>active,copied:()=>copied,message:()=>notice.children.span.textContent};
}

test('Archive combines normalized title, subject, date, category and saved state; reset restores all years',()=>{
  const {get,buttons,location,history,check,search,select,active}=fixture({query:'?ref=blog&kind=unknown#y2024'});
  check([0,1,2,3]);
  assert.equal(get('#archive-tools').hidden,false);
  assert.equal(get('#old-entrance').hidden,false);
  search('ＱUickＴＹＰＥ 打字'); check([0]);
  search('好题 数学 化学 2024/05'); check([2]);
  assert.equal(get('#old-entrance').hidden,true);
  select('工具');check([]);
  search('');check([0]);
  buttons[0].onclick();
  get('#only-saved').onclick();check([0]);
  select('旧博客');check([]);
  assert.match(get('#empty-reason').textContent,/没有匹配/);
  search('新年');
  assert.equal(new URL(location.href).searchParams.get('saved'),'1');
  assert.equal(new URL(location.href).searchParams.get('kind'),'旧博客');
  assert.ok(!decodeURI(location.href).includes('新年'));
  get('#reset-archive').onclick();check([0,1,2,3]);
  assert.equal(active(),get('#archive-query'));
  assert.equal(location.href,'https://example.org/archive/?ref=blog');
  assert.equal(history.state.index,9);
  assert.equal(get('#only-saved').children.span.textContent,'收藏 1');
  select('旧博客');check([3]);
  assert.equal(get('#old-entrance').hidden,false);
});

test('Save and undo sync to another tab; storage clear, page cache and history restore refresh the shelf',()=>{
  const store=new Map(),post=fixture({article:true,store,query:'?ref=1#comments'});
  const {check,get,window,location}=fixture({store,query:'?saved=1'});
  check([]);
  assert.match(get('#empty-reason').textContent,/还没有收藏/);
  const btn=post.buttons[0];
  btn.onclick();
  assert.deepEqual([...store],[[key,'1']]);
  assert.equal(btn.getAttribute('aria-pressed'),'true');
  assert.equal(post.notice.children.a.hidden,false);
  window.emit('storage',{key:'sj:theme'}); check([]);
  window.emit('storage',{key}); check([0]);
  btn.onclick();
  assert.equal(store.size,0);
  assert.equal(btn.getAttribute('aria-pressed'),'false');
  assert.equal(post.notice.children.a.hidden,true);
  window.emit('storage',{key});check([]);
  store.set(key,'1');window.emit('pageshow',{persisted:true});check([0]);
  store.clear();window.emit('storage',{key:null});check([]);
  location.href='https://example.org/archive/?kind=随笔';window.emit('popstate');check([1]);
});

test('Removing a saved row focuses the next visible bookmark or the filter when empty',()=>{
  const {buttons,get,check,active,store}=fixture({query:'?saved=1',
    store:new Map([[key,'1'],['sj:save:notes/problem/','1'],['sj:theme','dark']])});
  check([0,2]);
  buttons[0].onclick();check([2]);
  assert.equal(active(),buttons[2]);
  buttons[2].onclick();check([]);
  assert.equal(active(),get('#only-saved'));
  assert.deepEqual([...store],[['sj:theme','dark']]);
});

test('Blocked storage never shows a false success and archive search remains usable',()=>{
  const {buttons,check,search,message,notice}=fixture({disabled:true});
  buttons[0].onclick();
  assert.equal(buttons[0].getAttribute('aria-pressed'),'false');
  assert.equal(notice.hidden,false);
  assert.match(message(),/无法保存/);
  search('QUICKtype');check([0]);
});

test('Copy and manual fallback use only the canonical permalink',async()=>{
  for(const denyCopy of [false,true]){
    const page=fixture({article:true,denyCopy,query:'?private=test#comments'});
    const btn=page.get('#copy-url'),manual=page.get('#manual-url');
    assert.equal(btn.hidden,false);
    await btn.onclick();
    assert.equal(manual.hidden,!denyCopy);
    if(!denyCopy){assert.equal(page.copied(),url);continue}
    assert.equal(page.copied(),undefined);
    assert.equal(manual.value,url);
    assert.equal(page.active(),manual);
    assert.equal(manual.selected,true);
    assert.match(page.message(),/手动复制/);
    manual.onblur();assert.equal(manual.hidden,true);
  }
});

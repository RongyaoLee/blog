// Run with node filter.test.cjs. Exercise journal.js without a DOM or network.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/journal.js','utf8');
const start=source.indexOf("  const filters=$('.filters');");
const end=source.indexOf("  const dialog = $('#search')",start);
assert.ok(start>=0 && end>start,'Missing filter module');

function fixture(club,mode,initialKind=''){
  const animations=[];
  function element(dataset={}){
    const listeners={};
    return {
      dataset, hidden:false, attrs:{},
      style:{setProperty(key,value){this[key]=String(value)}},
      addEventListener(type,fn){listeners[type]=fn},
      emit(type,target=this){listeners[type]({target})},
      setAttribute(k,v){this.attrs[k]=String(v)},
      getAttribute(k){return this.attrs[k]},
      closest(selector){return selector==='[data-filter]' && 'filter' in dataset ? this : null}
    };
  }
  const buttons=['','互动','工具','随笔'].map(filter=>element({filter}));
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',!i));
  const filters=Object.assign(element(),{parentElement:{hidden:true},querySelectorAll:()=>buttons});
  const subjects=['','数学','物理','化学'];
  const subject=Object.assign(element(),{hidden:true,selectedIndex:0});
  Object.defineProperty(subject,'value',{
    get(){return subjects[this.selectedIndex]??''},
    set(value){this.selectedIndex=subjects.indexOf(value)}
  });
  const count=element(), grid=element(), window=element();
  const reduced=Object.assign(element(),{matches:mode==='reduce'});
  window.innerHeight=320;
  const data=club?['数学 化学','物理','数学','化学']:['互动','工具','互动','随笔'];
  const cards=data.map(v=>Object.assign(element(club?{subjects:v}:{kind:v}),{parentElement:grid}));
  cards.forEach((card,index)=>{
    card.getBoundingClientRect=()=>{
      if(card.hidden)return {top:0,bottom:0};
      const top=20+cards.filter(c=>!c.hidden).indexOf(card)*120;
      return {top,bottom:top+100};
    };
    if(mode!=='unsupported')card.animate=()=>{
      const animation={index,cancelled:false,cancel(){this.cancelled=true;this.oncancel?.()}};
      animations.push(animation);
      return animation;
    };
  });
  const browse=Object.assign(element(),{href:'./archive/'}),label=element();
  const nodes={'.filters':club?null:filters,'#subject':club?subject:null,'#club-count':count,'.pieces':grid,
    '.browse-all':club?null:browse,'.browse-all span':club?null:label};
  const $=selector=>nodes[selector]??null;
  const document={querySelector:$,querySelectorAll:selector=>['.feature','[data-subjects]'].includes(selector)?cards:[]};
  const home='https://example.org/blog/?ref=test&ref=two';
  const location={href:club?'https://example.org/weiwo/?ref=test&subject=数学#list':
    home+(initialKind?'&kind='+encodeURIComponent(initialKind):'')+'#list'};
  const history={state:{id:1},replaceState(state,_,url){this.state=state;location.href=String(url)}};
  vm.runInNewContext(source.slice(start,end),{$,reduced,document,window,URL,location,history});
  assert.equal(animations.length,0,'No motion on initial setup');
  function check(expected){
    assert.deepEqual(cards.flatMap((c,i)=>c.hidden?[]:[i]),expected);
    if(club)assert.equal(count.textContent,'共 '+expected.length+' 篇');
    if(mode!=='normal')assert.equal(animations.length,0,'No animation during fallback');
  }
  if(!club){
    assert.equal(filters.parentElement.hidden,false);
    assert.equal(filters.style['--slots'],'4');
    function checkKind(i){
      const kind=buttons[i].dataset.filter;
      check([[0,1,2,3],[0,2],[1],[3]][i]);
      assert.equal(filters.style['--slot'],String(i));
      assert.deepEqual(buttons.map(b=>b.attrs['aria-pressed']),buttons.map((_,j)=>String(j===i)));
      assert.equal(browse.href,'https://example.org/blog/archive/'+(kind?'?kind='+encodeURIComponent(kind):''));
      assert.equal(label.textContent,'查看全部'+(kind||'文章'));
    }
    if(initialKind){
      checkKind(2);
      location.href=home+'&kind=互动#list';
      window.emit('pageshow');
      checkKind(1);
      location.href=home+'&kind=随笔#list';
      window.emit('popstate');
      checkKind(3);
      location.href=home+'&kind=unknown#list';
      window.emit('popstate');
      checkKind(0);
      assert.equal(animations.length,0,'Direct links and history restoration should not animate');
      return;
    }
    checkKind(0);
    for(const i of [1,1,2,3,3,1,0]){
      const old=animations.slice(),same=buttons[i].getAttribute('aria-pressed')==='true';
      filters.emit('click',buttons[i]);
      checkKind(i);
      const url=new URL(location.href);
      assert.equal(url.searchParams.get('kind'),buttons[i].dataset.filter||null);
      assert.deepEqual(url.searchParams.getAll('ref'),['test','two']);
      assert.equal(url.hash,'#list');
      assert.equal(history.state.id,1);
      if(mode!=='normal')continue;
      if(!old.length)assert.deepEqual(animations.map(a=>a.index),[2],'Only the second interactive card moved');
      if(same){
        assert.equal(animations.length,old.length,'Do not replay the active filter');
        assert.equal(old.at(-1).cancelled,false,'Do not interrupt the active filter');
      }
      else assert.ok(old.every(a=>a.cancelled),'Cancel ongoing motion when switching');
      for(const {index} of animations.slice(old.length)){
        assert.ok(!cards[index].hidden && cards[index].getBoundingClientRect().top<window.innerHeight,
          'Do not animate hidden or offscreen cards');
      }
    }
    if(mode==='normal'){
      assert.deepEqual(animations.filter(a=>!a.cancelled).map(a=>a.index),[1,2]);
      reduced.matches=true;
      reduced.emit('change');
      assert.ok(animations.every(a=>a.cancelled),'Cancel in-flight animation when reduced motion is enabled');
      const before=animations.length;
      filters.emit('click',buttons[1]);
      assert.equal(animations.length,before);
    }
    return;
  }
  assert.equal(subject.hidden,false);
  assert.equal(subject.value,'数学');
  check([0,2]);
  for(const i of [2,1,3,0]){
    subject.value=subjects[i];
    subject.emit('change');
    check([[0,1,2,3],[0,2],[1],[0,3]][i]);
    const url=new URL(location.href);
    assert.equal(url.searchParams.get('subject'),subjects[i]||null);
    assert.equal(url.searchParams.get('ref'),'test');
    assert.equal(url.hash,'#list');
    assert.equal(history.state.id,1);
  }
  location.href='https://example.org/weiwo/?subject=化学';
  const before=animations.length;
  if(mode==='normal')assert.ok(before>0,'Club selection should also animate');
  window.emit('pagehide');
  assert.ok(animations.every(a=>a.cancelled));
  window.emit('pageshow');
  check([0,3]);
  location.href='https://example.org/weiwo/?subject=unknown';
  window.emit('pageshow');
  assert.equal(subject.value,'');
  check([0,1,2,3]);
  assert.equal(animations.length,before,'Restoring from history should not replay motion');
}
for(const mode of ['unsupported','reduce','normal']){
  for(const club of [false,true])fixture(club,mode);
  fixture(false,mode,'工具');
}
console.log('PASS filter motion, cancellation, reduced motion, no WAAPI, subjects, history, archive links and reset');

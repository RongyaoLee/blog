// Run with node comments/ui.test.cjs. No browser, dependencies or network.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(__dirname + '/../comments.js', 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
const session = new Map();
const storage = {
  getItem: key => session.get(key) ?? null,
  setItem: (key, value) => session.set(key, value),
  removeItem: key => session.delete(key)
};

class Element extends EventTarget {
  classList = {toggle:(name,active)=>{
    const classes = new Set((this.className||'').split(' ').filter(Boolean));
    if(active) classes.add(name); else classes.delete(name);
    this.className = [...classes].join(' ');
  }};
  children = []; style = {}; dataset = {}; value = ''; textContent = '';
  disabled = false; hidden = false; readOnly = false; draws = [];
  constructor(tag) { super(); this.tag = tag; }
  get firstChild() { return this.children[0] ?? null; }
  get firstElementChild() { return this.firstChild; }
  get parentNode() { return this.parentElement; }
  insertBefore(node,ref) {
    if (node===ref) return node;
    if (node instanceof Element) {
      for (let p=this;p;p=p.parentElement) if (p===node) throw Error('Cyclic comment tree');
      node.remove();
      node.parentElement=this;
    }
    const i = ref==null ? this.children.length : this.children.indexOf(ref);
    if (i<0) throw Error('Reference node not in parent');
    this.children.splice(i,0,node);
    return node;
  }
  append(...nodes) { for (const node of nodes) this.insertBefore(node,null); }
  prepend(...nodes) { for (const node of nodes.reverse()) this.insertBefore(node,this.firstChild); }
  replaceChildren(...nodes) {
    for (const old of [...this.children]) if(old instanceof Element) old.remove();
    this.children = []; this.textContent=''; this.append(...nodes);
  }
  remove() {
    if (this.parentElement) this.parentElement.children=this.parentElement.children.filter(n=>n!==this);
    this.parentElement=null;
  }
  setAttribute(name, value) { this[name] = value; }
  after(...nodes) {
    const p=this.parentElement;
    if(!p)return;
    const next=p.children[p.children.indexOf(this)+1];
    for(const node of nodes)p.insertBefore(node,next);
  }
  replaceWith(node) { this.after(node); this.remove(); }
  scrollIntoView(options) { this.scrolled=options; }
  select() { this.selected=true; }
  focus() { this.dispatchEvent(new Event('focus')); }
  click() { if (!this.disabled) this.onclick?.(); }
  getContext() {
    const draws = this.draws;
    return {fillRect(...args) { draws.push([this.fillStyle,...args]); }};
  }
}
function portrait(button) {
  const face = button.children[0];
  assert.ok(face.className.split(' ').includes('sj-face'));
  return JSON.stringify([face.src, face.style, face.draws, face.children.map(c => [c.src,c.style])]);
}
const primary = 'https://shuijing.win', secondary = 'https://shuijing-comments-edge.pages.dev';
function page(topic, hasBackup = false, local = new Map(), {url=primary,observe=false,clipboard}={}) {
  const window = new EventTarget(), document = new EventTarget();
  window.location = new URL(url);
  if(observe)window.IntersectionObserver=class {
    constructor(callback){window.appear=()=>callback([{isIntersecting:true}]);}
    observe(){}
    disconnect(){window.disconnected=true;}
  };
  const localStorage = {
    getItem:key=>local.get(key)??null, setItem:(key,value)=>local.set(key,String(value)),
    removeItem:key=>local.delete(key)
  };
  const area = new Element(), form = new Element(), message = new Element();
  message.maxLength=1000;
  const shuffle = new Element(), send = new Element(), more = new Element();
  const notice = new Element(), result = new Element(), list = new Element();
  const gallery = new Element(), browse = new Element(), styles = new Element();
  gallery.hidden = form.hidden = more.hidden = true;
  const login = new Element('button'), panel = new Element(), undo = new Element();
  const identity = new Element(), tip = new Element();
  login.textContent = 'GitHub 登录';
  login.hidden = panel.hidden = undo.hidden = true;
  area.dataset = {topic,api:'/api/comments',portraits:'portraits.webp',extras:'extras.webp',anime:'anime.webp',special:'special.webp',ownerAvatar:'owner.webp'};
  if (hasBackup) area.dataset.secondary = hasBackup===true ? secondary : hasBackup;
  document.querySelector = key => key === '.comments[data-api]' ? area : null;
  document.createElement = tag => new Element(tag);
  document.createElementNS = (namespaceURI,tag) => Object.assign(new Element(tag),{namespaceURI});
  area.querySelector = key => ({form,'.thread':list,'.sj-more':more,'.sj-notice':notice,'.sj-result':result,
    '.sj-login':login,'.sj-owner-panel':panel,'.sj-undo':undo})[key];
  form.querySelector = key => ({'.sj-shuffle':shuffle,'[type="submit"]':send,'.sj-browse':browse,'#sj-avatars':gallery,'.sj-styles':styles,
    '.sj-identity':identity,'#sj-avatar-tip':tip})[key];
  form.elements = {message,nickname:new Element(),website:new Element()};
  identity.append(form.elements.nickname,tip);
  form.append(shuffle,identity,browse,styles,gallery,message,send,result);
  const composer=new Element('div');
  composer.append(form);
  area.append(login,panel,composer,undo,list,notice,more);
  class FormData {
    constructor(f) { return Object.entries(f.elements).map(([k,v]) => [k,v.value]); }
  }
  const calls = [], timers = new Set();
  function fetch(url, options) {
    return new Promise((resolve,reject) => {
      options.signal.addEventListener('abort', () => reject(options.signal.reason));
      calls.push({url:new URL(url), options, method:options.method || 'GET', body:options.body && JSON.parse(options.body),
        reply: (data,status=200) => resolve({ok:status>=200 && status<300,status,json:async () => data}), reject});
    });
  }
  // Check outside fetch so the UI cannot catch assertion failures as network errors.
  function verifyRoutes() {
    for (const {url,options} of calls) {
      const local = url.origin === primary;
      if (!local) {
        assert.ok(hasBackup);
        assert.equal(url.origin,secondary);
      }
      assert.ok(!url.searchParams.has('owner'));
      if (!url.searchParams.has('github')) assert.equal(url.searchParams.get('topic'),topic);
      if (!options.body) assert.equal(new Headers(options.headers).has('authorization'),false);
      assert.equal(url.pathname,local ? '/api/comments' : '/comments');
      assert.equal(options.mode,local ? 'same-origin' : 'cors');
      assert.equal(options.redirect,'error');
      assert.equal(options.credentials,'omit');
    }
  }
  let random = 100;
  const crypto = { getRandomValues(a) { a[0] = random += 42; return a; } };
  vm.runInNewContext(source, {window,document,location:window.location,URL,AbortController,Event,FormData,fetch,crypto,
    sessionStorage:storage,localStorage,navigator:{clipboard},IntersectionObserver:window.IntersectionObserver,
    setTimeout(fn,delay) { fn.delay=delay; timers.add(fn); return fn; }, clearTimeout(fn) { timers.delete(fn); }
  }, {filename:'comments.js'});
  assert.equal(form.hidden,false);
  const reads = calls.filter(c => !c.url.searchParams.has('github'));
  assert.equal(reads.length,1);
  assert.equal(reads[0].method,'GET');
  assert.equal(reads[0].url.origin,primary);
  if(!local.has('sj:owner:v1')&&!local.has('sj:github:v1')) assert.equal(calls.length,1);
  verifyRoutes();
  assert.match(notice.textContent,/读取|加载/);
  const submit = () => form.dispatchEvent(new Event('submit',{cancelable:true}));
  return {window,area,form,message,shuffle,browse,gallery,styles,send,more,notice,result,list,calls,submit,timers,verifyRoutes,
    login,panel,undo,identity,tip,composer};
}
async function check(topic,offline) {
  const p = page(topic);
  if (offline) {
    p.calls[0].reject(new TypeError('offline'));
    await tick();
    assert.match(p.notice.textContent,/无法|失败/);
    assert.equal(p.more.hidden,false);
    p.more.click();
  }
  p.calls.at(-1).reply({items:[],more:false});
  await tick();
  assert.match(p.notice.textContent,/还没有|暂无/);
  assert.equal(p.more.hidden,true);
  const text = '留言 ' + topic;
  assert.equal(p.message.value,'');
  p.message.value = text;
  p.message.dispatchEvent(new Event('input'));
  const seen = new Set([portrait(p.shuffle)]);
  for (let i=1; i<52; ++i) {
    p.shuffle.click();
    seen.add(portrait(p.shuffle));
  }
  assert.equal(seen.size,52);
  p.browse.click();
  assert.equal(p.gallery.hidden,false);
  assert.equal(p.gallery.children.length,52);
  assert.deepEqual(new Set(p.gallery.children.map(portrait)),seen);
  assert.deepEqual(p.styles.children.map(b => b.textContent),['精选','动漫','人物','猫咪','动物']);
  const visible = () => p.gallery.children.filter(b => !b.hidden);
  const covered = new Set();
  for (const [i,tab] of p.styles.children.entries()) {
    tab.click();
    assert.equal(tab['aria-pressed'],'true');
    assert.equal(visible().length,[8,12,12,12,8][i]);
    if (i===0) assert.equal(visible()[4].children[0].children[0].src,'special.webp');
    if (i===1) {
      assert.equal(visible().filter(b=>b.children[0].children[0].src==='anime.webp').length,9);
      assert.equal(visible().filter(b=>b.children[0].children[0].src==='special.webp').length,3);
    }
    if (i===3) assert.ok(visible().every(b => b.children[0].children[0].src==='extras.webp'));
    visible().forEach(b => covered.add(b));
  }
  assert.equal(covered.size,52);
  p.styles.children[offline ? 4 : 1].click();
  const option = visible()[1];
  option.click();
  assert.equal(p.gallery.hidden,true);
  const selected = portrait(p.shuffle);
  assert.equal(selected,portrait(option));
  p.submit(); p.submit();
  assert.equal(p.send.disabled,true);
  assert.equal(p.shuffle.disabled,true);
  assert.equal(p.browse.disabled,true);
  const posts = () => p.calls.filter(c => c.method === 'POST');
  assert.equal(posts().length,1);
  const first = posts()[0];
  assert.equal(first.body.message,text);
  assert.ok(Number.isInteger(first.body.avatar));
  assert.equal(p.timers.size,1);
  for (const timeout of p.timers) timeout();
  await tick();
  assert.match(p.result.textContent,/保留|草稿/);
  assert.equal(p.message.value,text);
  assert.equal(page(topic).message.value,text);
  assert.equal(p.send.disabled,false);
  assert.equal(p.shuffle.disabled,false);
  assert.equal(p.browse.disabled,false);
  p.window.dispatchEvent(new Event('online'));
  await tick();
  assert.equal(posts().length,1);
  assert.equal(p.calls.at(-1).method,'GET');
  p.calls.at(-1).reply({items:[],more:false});
  await tick();
  p.submit(); p.submit();
  assert.equal(posts().length,2);
  const second = posts()[1];
  assert.equal(second.body.avatar,first.body.avatar);
  second.reply({item:{...second.body,id:1,created:Date.now()}});
  await tick();
  assert.match(p.result.textContent,/已发表|成功/);
  assert.equal(p.list.children.length,1);
  assert.equal(portrait(rowFor(p,1)),selected);
  assert.equal(p.message.value,'');
  assert.equal(page(topic).message.value,'');
  p.verifyRoutes();
  console.log('PASS',topic,offline ? 'offline + retry' : 'online','shuffle, timeout, draft, single POST per action, avatar round trip, clear');
}
async function checkRoutes(failPrimary) {
  const p = page(failPrimary ? 'notes/backup' : 'notes/primary',true);
  const expected = [['GET',primary]];
  const trace = () => {
    p.verifyRoutes();
    assert.deepEqual(p.calls.map(c => [c.method,c.url.origin]),expected);
  };
  // An early double submit must wait for the read to establish a working route.
  p.message.value = '测试回退';
  p.submit(); p.submit();
  await tick();
  trace();
  if (failPrimary) {
    p.calls[0].reject(new TypeError('offline'));
    await tick();
    expected.push(['GET',secondary]);
    trace();
  }
  const route = failPrimary ? secondary : primary;
  p.calls.at(-1).reply({items:[],more:false});
  await tick();
  expected.push(['POST',route]);
  trace();
  assert.equal(p.calls.at(-1).body.message,'测试回退');
  p.calls.at(-1).reject(new TypeError('lost acknowledgement'));
  await tick();
  trace();
  assert.match(p.result.textContent,/保留|草稿/);
  assert.equal(p.message.value,'测试回退');
  p.window.dispatchEvent(new Event('online'));
  await tick();
  expected.push(['GET',route]);
  trace();
  p.calls.at(-1).reply({items:[],more:false});
  await tick();
  trace();
  console.log('PASS',failPrimary ? 'GET fallback' : 'primary only','one POST to confirmed route, no replay');
}
function fireTimer(p,delay){
  const fn=[...p.timers].find(f=>f.delay===delay);
  assert.ok(fn,'Missing timer at '+delay);
  p.timers.delete(fn);
  fn();
}
async function checkSlowRoutes(){
  const p=page('notes/slow',true);
  // Ignore cancellation after response headers, as when a parsed body is already queued.
  let late;
  p.calls[0].reply(new Promise(resolve=>{late=resolve}));
  p.message.value='慢线只发一次';
  p.submit();p.submit();
  await tick();
  assert.equal(p.calls.length,1);
  fireTimer(p,1500);
  assert.equal(p.calls.length,2);
  const alternate=p.calls[1];
  assert.equal(alternate.method,'GET');
  assert.equal(alternate.url.origin,secondary);
  assert.equal(p.calls[0].options.signal.aborted,false);
  const entry={id:12,message:'较早的评论',nickname:'读者',created:Date.now(),avatar:1};
  alternate.reply({items:[entry],more:true});
  await tick();
  assert.equal(p.calls[0].options.signal.aborted,true);
  assert.equal(alternate.options.signal.aborted,false);
  const post=p.calls[2];
  assert.equal(post.method,'POST');
  assert.equal(post.url.origin,secondary);
  assert.ok([...p.timers].some(fn=>fn.delay===45000));
  p.submit();
  post.reply({item:{...entry,...post.body,id:13}});
  await tick();
  late({items:[{...entry,id:14,message:'过期数据'}],more:false});
  await tick();
  assert.equal(p.timers.size,0);
  assert.deepEqual(rowsIn(p.list).map(r=>r.id),['comment-13','comment-12']);
  assert.equal(p.more.hidden,false);
  p.more.click();
  assert.equal(p.calls.at(-1).url.origin,secondary);
  fireTimer(p,1500);
  assert.equal(p.calls.at(-1).url.origin,primary);
  assert.ok(p.calls.slice(-2).every(c=>c.url.searchParams.get('before')==='12'));
  p.calls.at(-1).reply({error:'稍后再试'},503);
  await tick();
  assert.equal(p.more.disabled,true,'A transient error must not cancel a healthy in-flight GET');
  p.calls.at(-2).reply({items:[],more:false});
  await tick();
  assert.equal(p.more.hidden,true);
  assert.equal(p.calls.filter(c=>c.method==='POST').length,1);
  p.verifyRoutes();

  const q=page('notes/slow-primary',true);
  fireTimer(q,1500);
  q.calls[0].reply({items:[entry],more:false});
  await tick();
  assert.equal(q.calls[1].options.signal.aborted,true);
  assert.equal(q.timers.size,0);
  assert.equal(q.calls.length,2);
  rowFor(q,12);
  q.verifyRoutes();
  console.log('PASS slow GET: staggered fallback, first valid page wins, stale body ignored, pagination, one slow POST');
}
async function checkStaleReads(){
  for(const success of [true,false]){
    const p=page('notes/stale-'+success);
    let late;
    p.calls[0].reply(new Promise(resolve=>{late=resolve}));
    p.message.value='刚发布的留言';
    p.submit();
    await tick();
    const write=p.calls[1];
    assert.equal(write.method,'POST');
    const item={...write.body,id:50,nickname:'访客',created:Date.now()};
    if(success)write.reply({item});
    else fireTimer(p,45000);
    await tick();
    assert.equal(p.calls[0].options.signal.aborted,true);
    if(!success){
      assert.equal(p.message.value,'刚发布的留言');
      assert.equal(p.more.disabled,false);
      p.more.click();
    }
    assert.equal(p.calls[2].method,'GET');
    assert.equal(p.calls[2].url.searchParams.has('before'),false);
    late({items:[{...item,id:51,message:'旧数据'}],more:false});
    await tick();
    assert.equal(p.more.disabled,true,'A stale request must not unlock the active read');
    assert.doesNotMatch(contents(p.list),/旧数据/);
    p.calls[2].reply({items:[item],more:false});
    await tick();
    rowFor(p,50);
    assert.equal(p.more.disabled,false);
    assert.equal(p.calls.length,3);
    p.verifyRoutes();
  }
  console.log('PASS pending GET during write: fresh page after success, retry from newest after timeout, no replay');
}
async function checkReadErrors(){
  const p=page('notes/outage',true);
  p.calls[0].reply({error:'服务暂时不可用。'},503);
  await tick();
  assert.equal(p.calls.length,2);
  p.calls[1].reply({items:null,more:false});
  await tick();
  assert.equal(p.more.hidden,false);
  assert.equal(p.timers.size,0);
  p.more.click();
  p.calls[2].reply({error:'请稍后再试。'},429);
  await tick();
  assert.equal(p.calls.length,3);
  assert.match(p.notice.textContent,/请稍后再试/);
  assert.equal(p.timers.size,0);
  p.verifyRoutes();
  const q=page('notes/blocked','https://untrusted.example',new Map([[key,token]]));
  q.calls[0].reject(new TypeError('offline'));
  await tick();
  request(q,'status').reply({owner:false,login:'reader-1',githubId:321});
  await tick();
  q.message.value='只发送到既有服务';
  q.submit();
  await tick();
  assert.equal(q.calls.at(-1).method,'POST');
  assert.ok(q.calls.every(c=>c.url.origin===primary));
  q.verifyRoutes();
  console.log('PASS invalid backup blocked, transient error fallback, rate limit honored, no credential on GET');
}
function findClass(root,name) {
  if (root.className?.split(' ').includes(name)) return root;
  for (const node of root.children || []) {
    const found = findClass(node,name);
    if (found) return found;
  }
}
function contents(node) {
  return typeof node === 'string' ? node : node.textContent + node.children.map(contents).join('');
}
function rowsIn(node) {
  if (node.className?.split(' ').includes('sj-message')) return [node];
  return (node.children || []).flatMap(rowsIn);
}
function rowFor(p,id) {
  const rows=rowsIn(p.list).filter(row=>row.id==='comment-'+id);
  assert.equal(rows.length,1,'Expected one copy of comment '+id);
  return rows[0];
}
function under(p,id,parent) {
  const row=rowFor(p,id), branch=row.parentElement;
  assert.ok(branch.className.split(' ').includes('sj-branch'));
  if (!parent) assert.equal(branch.parentElement,p.list);
  else {
    const siblings=branch.parentElement;
    assert.ok(siblings.className.split(' ').includes('sj-children'));
    assert.equal(siblings.parentElement,rowFor(p,parent).parentElement);
    assert.ok(!siblings.hidden && !branch.hidden);
    const quote=findClass(row,'sj-quote');
    assert.ok(!quote || (quote.hidden && !contents(quote)),'Avoid repeating loaded parent text');
  }
  return row;
}
async function checkReplies() {
  const topic = 'notes/replies';
  const parent = {id:11,nickname:'测试',message:'第一句',created:Date.now(),avatar:2};
  const context = p => findClass(p.form,'sj-reply-context');
  const active = p => {
    assert.equal(context(p).hidden,false);
    assert.equal(p.send.textContent,'发表回复');
  };
  const inactive = p => {
    assert.ok(!context(p) || context(p).hidden);
    assert.notEqual(p.send.textContent,'发表回复');
    assert.equal(p.form.parentElement,p.composer);
  };
  const inline = (p,id) => {
    const row=rowFor(p,id), branch=row.parentElement;
    assert.equal(branch.children[branch.children.indexOf(row)+1],p.form);
    assert.equal(p.composer.children.length,0);
  };
  function type(p,value) {
    p.message.value = value;
    p.message.dispatchEvent(new Event('input'));
  }
  function post(p) {
    const count = p.calls.length;
    p.submit();
    assert.equal(p.calls.length,count+1);
    const request = p.calls.at(-1);
    assert.equal(request.method,'POST');
    assert.equal(request.body.message,p.message.value);
    return request;
  }
  const p = page(topic);
  p.calls[0].reply({items:[parent],more:false});
  await tick();
  const reply = findClass(p.list,'sj-reply');
  reply.click();
  active(p);
  inline(p,11);
  assert.match(contents(context(p)),/回复 @测试/);
  assert.match(contents(context(p)),/第一句/);
  p.window.dispatchEvent(new Event('pagehide'));
  inactive(page(topic));
  type(p,'普通评论');
  findClass(context(p),'sj-cancel-reply').click();
  inactive(p);
  assert.equal(p.message.value,'普通评论');
  const canceled = page(topic);
  inactive(canceled);
  assert.equal(canceled.message.value,'普通评论');
  const plain = post(p);
  assert.ok(!Object.hasOwn(plain.body,'replyTo'));
  plain.reply({item:{...plain.body,id:12,created:Date.now()}});
  await tick();
  assert.equal(p.message.value,'');
  assert.ok(!findClass(p.list.children[0],'sj-quote'));

  reply.click();
  type(p,'第二句');
  const failed = post(p);
  assert.equal(failed.body.replyTo,11);
  failed.reject(new TypeError('offline'));
  await tick();
  active(p);
  assert.equal(p.message.value,'第二句');
  p.window.dispatchEvent(new Event('pagehide'));
  const other = page('notes/unrelated');
  inactive(other);
  assert.equal(other.message.value,'');
  const restored = page(topic);
  active(restored);
  assert.match(contents(context(restored)),/回复 @测试/);
  assert.equal(restored.message.value,'第二句');
  restored.calls[0].reply({items:[parent],more:false});
  await tick();
  inline(restored,11);
  assert.match(contents(context(restored)),/第一句/);
  const retry = post(restored);
  assert.equal(retry.body.replyTo,11);
  retry.reply({item:{...retry.body,id:13,created:Date.now(),reply:parent}});
  await tick();
  inactive(restored);
  assert.equal(restored.message.value,'');
  inactive(page(topic));
  assert.equal(restored.list.children.length,1);
  under(restored,11);
  const row = under(restored,13,11);
  assert.match(contents(row),/第二句/);

  findClass(row,'sj-reply').click();
  active(restored);
  inline(restored,13);
  type(restored,'第三句');
  const nested = post(restored);
  assert.equal(nested.body.replyTo,13);
  nested.reply({item:{...nested.body,id:14,created:Date.now(),reply:{id:13,nickname:'访客',message:'第二句'}}});
  await tick();
  assert.equal(restored.list.children.length,1);
  assert.match(contents(under(restored,14,13)),/第三句/);
  inactive(restored);
  type(restored,'新的普通评论');
  const next = post(restored);
  assert.ok(!Object.hasOwn(next.body,'replyTo'));
  next.reply({item:{...next.body,id:15,created:Date.now()}});
  await tick();
  assert.equal(restored.list.children.length,2);
  under(restored,15);
  under(restored,14,13);
  p.verifyRoutes();
  restored.verifyRoutes();
  console.log('PASS replies: cancel, topic-scoped recovery, direct and nested replies, reset');
}
async function checkPagination() {
  const entry=(id,message,reply)=>({id,nickname:'访客'+id,message,created:Date.now()+id,avatar:3,reply});
  const parent=entry(31,'主楼'), first=entry(32,'先回',parent), second=entry(33,'后回',parent);
  const nested=entry(34,'继续回复',first);
  const p=page('notes/pages');
  p.calls[0].reply({items:[nested,second,first],more:true});
  await tick();
  assert.match(contents(p.list),/主楼/);
  under(p,34,32);
  p.more.click();
  assert.equal(p.calls.at(-1).url.searchParams.get('before'),'32');
  p.calls.at(-1).reply({items:[parent],more:false});
  await tick();
  assert.equal(p.list.children.length,1);
  under(p,31);
  under(p,32,31); under(p,33,31); under(p,34,32);
  assert.deepEqual(rowsIn(p.list).map(r=>r.id),['comment-31','comment-32','comment-34','comment-33']);
  // An ancestor included for context must not consume the page cursor, or duplicate later.
  const q=page('notes/parents');
  q.calls[0].reply({items:[nested,second],parents:[first,parent],more:true});
  await tick();
  assert.equal(q.list.children.length,1);
  under(q,32,31); under(q,33,31); under(q,34,32);
  q.more.click();
  assert.equal(q.calls.at(-1).url.searchParams.get('before'),'33');
  q.calls.at(-1).reply({items:[first,parent],more:false});
  await tick();
  assert.deepEqual(rowsIn(q.list).map(r=>r.id),['comment-31','comment-32','comment-34','comment-33']);
  const hidden=page('notes/removed');
  hidden.calls[0].reply({items:[entry(35,'仍可见的回复',{id:31})],more:false});
  await tick();
  assert.match(contents(rowFor(hidden,35)),/仍可见的回复/);
  assert.match(contents(hidden.list),/原评论已不可见/);
  console.log('PASS threads: newest-first pages, ancestors, chronological siblings, deduplication, removed parents');
}
async function checkLinks() {
  const entry=(id,reply)=>({id,nickname:'读者'+id,message:'内容'+id,avatar:1,created:Date.now(),reply});
  const base=primary+'/tools/quicktype/', topic='notes/tool-quicktype';
  const change=(p,hash)=>{p.window.location.hash=hash;p.window.dispatchEvent(new Event('hashchange'))};
  const clipboard={writeText:async value=>{clipboard.text=value}};
  const p=page(topic,false,new Map(),{observe:true,clipboard,url:base+'?utm_source=a#comment-14'});
  assert.ok(p.window.disconnected,'an anchor should bypass lazy loading');
  p.calls[0].reply({items:[entry(61),entry(59)],more:true});
  await tick();
  p.window.appear();
  assert.equal(p.calls.length,2);
  assert.equal(p.calls[1].url.searchParams.get('before'),'15');
  const root=entry(1), parent=entry(6,root), target=entry(14,parent);
  p.calls[1].reply({items:[target,entry(12)],parents:[parent,root],more:true});
  await tick();
  const row=under(p,14,6);
  under(p,6,1);
  assert.ok(row.scrolled);
  assert.match(row.className,/sj-linked/);
  assert.doesNotMatch(contents(p.list),/内容12/);
  const link=findClass(row,'sj-permalink');
  assert.equal(link.href,base+'#comment-14');
  link.click();
  await tick();
  assert.equal(clipboard.text,link.href);
  assert.equal(contents(link),'已复制');
  fireTimer(p,1800);
  assert.equal(contents(link),'');
  assert.equal(p.calls.length,2);
  p.more.click();
  assert.equal(p.calls[2].url.searchParams.get('before'),'59');
  p.calls[2].reply({items:[entry(33),target,entry(12),parent,root],more:false});
  await tick();
  assert.deepEqual(rowsIn(p.list).map(row=>row.id),[61,59,33,12,1,6,14].map(id=>'comment-'+id));
  change(p,'#comment-33');
  assert.doesNotMatch(row.className,/sj-linked/);
  assert.ok(rowFor(p,33).scrolled);
  change(p,'#comment-15');
  assert.match(contents(findClass(p.area,'sj-link-notice')),/没找到/);
  change(p,'#comments');
  assert.equal(contents(findClass(p.area,'sj-link-notice')),'');
  assert.equal(p.calls.length,3);
  p.verifyRoutes();
  console.log('PASS comment links: lazy wake, direct cursor, ancestry, no query leak, pagination order and hash changes');
}
async function checkLinkErrors() {
  const url=primary+'/#comment-12', topic='notes/links';
  const item=id=>({id,nickname:'读者',message:'内容'+id,avatar:1,created:Date.now()});
  const p=page(topic,false,new Map(),{url});
  p.calls[0].reply({items:[item(31)],more:true});
  await tick();
  p.calls[1].reject(new TypeError('offline'));
  await tick();
  assert.equal(p.calls.length,2);
  findClass(p.area,'sj-retry-link').click();
  p.calls[2].reply({items:[item(11)],more:true});
  await tick();
  assert.match(contents(findClass(p.area,'sj-link-notice')),/没找到/);
  assert.equal(rowsIn(p.list).length,1,'Do not highlight a neighbor when the comment was deleted');
  const goto=id=>{p.window.location.hash='#comment-'+id;p.window.dispatchEvent(new Event('hashchange'))};
  for(const id of ['-1','0','01','12?x','9007199254740991','&before=1'])goto(id);
  assert.equal(p.calls.length,3);
  goto(5);
  goto(4);
  assert.equal(p.calls[3].options.signal.aborted,true);
  p.form.dispatchEvent(new Event('focusin'));
  assert.equal(p.calls[4].options.signal.aborted,true);
  goto(31);
  const row=rowFor(p,31);
  findClass(row,'sj-permalink').click();
  await tick();
  const manual=findClass(row,'sj-manual-link');
  assert.ok(manual.selected&&manual.readOnly);
  assert.equal(manual.value,primary+'/#comment-31');
  assert.equal(p.calls.length,5);
  const count=findClass(p.form,'sj-length');
  assert.ok(count.hidden);
  p.message.value='好🍵';
  p.message.dispatchEvent(new Event('input'));
  assert.equal(count.textContent,'3 / 1000');
  p.submit();
  p.calls[5].reply({item:{...item(32),message:p.message.value}});
  await tick();
  assert.ok(count.hidden);
  p.verifyRoutes();
  console.log('PASS comment links: deleted target, invalid URLs, stale reads, retries, editor priority, manual copy and length');
}
const key='sj:github:v1', oldKey='sj:owner:v1', token='ab'.repeat(32), challenge='cd'.repeat(32);
function request(p,action) {
  const param = ['delete','restore'].includes(action) ? 'moderate' : 'github';
  const matches = p.calls.filter(c => c.url.searchParams.get(param)===action);
  assert.equal(matches.length,1,action);
  const c = matches[0];
  assert.equal(c.method,'POST');
  assert.equal(c.url.origin,primary);
  assert.ok(!c.url.href.includes(token) && !c.url.href.includes(challenge));
  assert.ok(!c.options.body.includes(token));
  const authorization = new Headers(c.options.headers).get('authorization');
  assert.equal(authorization,['start','poll'].includes(action) ? null : 'Bearer '+token);
  return c;
}
async function logIn(p,local,identity) {
  assert.equal(p.login.hidden,false);
  assert.match(contents(p.login),/GitHub\s*登录/);
  p.login.click();
  await tick();
  request(p,'start').reply({challenge,userCode:'ABCD-EFGH',interval:5,expiresIn:900});
  await tick();
  assert.match(contents(p.panel),/ABCD-EFGH/);
  const link=p.panel.children.find(n=>n.tag==='a');
  assert.equal(link.href,'https://github.com/login/device');
  assert.ok(!local.has(key) && !local.has(oldKey));
  const [poll] = p.timers;
  p.timers.delete(poll);
  poll();
  await tick();
  const pending = request(p,'poll');
  assert.equal(pending.body.challenge,challenge);
  pending.reply({token,expiresIn:3600,...identity});
  await tick();
  assert.equal(local.get(key),token);
  assert.ok(!local.has(oldKey));
  assert.equal(p.panel.hidden,true);
  assert.match(contents(p.login),/退出/);
}
async function checkOwner() {
  const topic = 'notes/owner', local = new Map();
  const identity = {owner:true,login:'shuijing',githubId:121116758};
  const visitor = {id:21,nickname:'访客',message:'留言',created:Date.now(),avatar:3};
  const author = {...visitor,id:22,nickname:'shuijing',message:'回复',isOwner:true,reply:visitor};
  const thread = {items:[visitor,author],more:false};
  const p = page(topic,true,local);
  p.calls[0].reply(thread);
  await tick();
  const row=under(p,21), ownerRow=under(p,22,21);
  assert.ok(!findClass(p.list,'sj-delete'));
  assert.ok(!findClass(row,'sj-badge'));
  assert.ok(!findClass(row,'sj-owner-face'));
  const face = findClass(ownerRow,'sj-owner-face');
  assert.equal(face.tag,'img');
  assert.equal(face.src,'owner.webp');
  assert.equal(findClass(ownerRow,'sj-face'),face);
  assert.equal(findClass(ownerRow,'sj-badge').tag,'span');
  await logIn(p,local,identity);
  assert.equal(p.form.elements.nickname.value,'shuijing');
  assert.equal(p.form.elements.nickname.readOnly,true);
  assert.equal(findClass(p.shuffle,'sj-owner-face').src,'owner.webp');
  assert.equal(p.browse.hidden,true);
  const actions = findClass(row,'sj-actions');
  assert.ok(findClass(actions,'sj-reply'));
  const before = p.calls.length;
  findClass(actions,'sj-delete').click();
  assert.equal(p.calls.length,before);
  findClass(actions,'sj-cancel').click();
  assert.equal(p.calls.length,before);
  assert.equal(row.hidden,false);
  findClass(actions,'sj-delete').click();
  assert.equal(p.calls.length,before);
  findClass(actions,'sj-delete').click();
  const del = request(p,'delete');
  assert.deepEqual(del.body,{id:21});
  del.reply({ok:true});
  await tick();
  assert.equal(row.hidden,true);
  assert.equal(ownerRow.hidden,false);
  for(let node=ownerRow;node;node=node.parentElement) assert.equal(node.hidden,false);
  assert.match(contents(ownerRow),/原评论已不可见/);
  assert.doesNotMatch(contents(ownerRow),/留言/);
  assert.equal(p.undo.hidden,false);
  p.undo.children.find(n=>n.tag==='button').click();
  const restore = request(p,'restore');
  assert.deepEqual(restore.body,{id:21});
  restore.reply({ok:true});
  await tick();
  assert.equal(row.hidden,false);
  assert.equal(p.undo.hidden,true);
  under(p,22,21);
  p.verifyRoutes();

  const legacy = new Map([[oldKey,token]]);
  const returning = page(topic,true,legacy);
  returning.calls.find(c=>c.method==='GET').reply(thread);
  await tick();
  assert.ok(!findClass(returning.list,'sj-delete'));
  request(returning,'status').reply({...identity,expiresIn:3500});
  await tick();
  assert.ok(findClass(returning.list,'sj-delete'));
  returning.verifyRoutes();
  const expired = page(topic,true,local);
  expired.calls.find(c=>c.method==='GET').reply(thread);
  await tick();
  request(expired,'status').reply({error:'登录已失效，请重新登录。'},401);
  await tick();
  assert.ok(!local.has(key));
  assert.ok(!findClass(expired.list,'sj-delete'));
  expired.verifyRoutes();
  console.log('PASS owner: public badge, login, cancel, confirm delete, undo, legacy and expired session');
}
async function checkBrowserMarks() {
  const p=page('notes/browsers');
  const labels=['Chrome 131','Edge 129','微信 8','Safari 18','QQ 浏览器 14','Opera 114','Firefox 133','Samsung Internet 27'];
  const entry=(browser,idx)=>({id:101+idx,nickname:'访客',message:'评论',created:Date.now(),avatar:1,
    browser,region:idx===1?'':'山东'});
  p.calls[0].reply({items:[...labels.map(entry),entry('',8),entry('Mozilla/5.0 Chrome/129',9)],more:false});
  await tick();
  const signatures=new Set();
  for (const [i,label] of labels.entries()) {
    const meta=findClass(rowFor(p,101+i),'sj-meta').children[0];
    assert.equal(contents(meta),label+(i===1?'':' · IP 属地 山东'));
    const browser=findClass(meta,'sj-browser');
    assert.equal(contents(browser),label);
    const svg=browser.children[0];
    assert.equal(svg.tag,'svg');
    assert.equal(svg.namespaceURI,'http://www.w3.org/2000/svg');
    assert.equal(svg['aria-hidden'],'true');
    assert.equal(svg.focusable,'false');
    assert.ok(svg.children.length && svg.children.every(path=>
      path.tag==='path' && path.namespaceURI===svg.namespaceURI && path.d && path.fill));
    signatures.add(svg.children.map(path=>path.d).join(' '));
  }
  assert.equal(signatures.size,labels.length);
  for (const id of [109,110]) {
    const meta=findClass(rowFor(p,id),'sj-meta').children[0];
    assert.equal(contents(meta),'IP 属地 山东');
    assert.ok(!findClass(meta,'sj-browser'));
  }
  console.log('PASS browser metadata: eight distinct local SVGs, accessible labels, optional region and no raw UA');
}
async function checkGitHub() {
  const topic='notes/github',local=new Map(), p=page(topic,true,local);
  const identity={owner:false,login:'reader-1',githubId:654321};
  const avatar='https://avatars.githubusercontent.com/u/654321?s=96&v=4';
  const parent={id:41,nickname:'reader-1',message:'访客留言',avatar:5,created:Date.now()};
  p.calls[0].reply({items:[parent],more:false});
  await tick();
  assert.ok(!findClass(p.list,'sj-github'));
  const nick=p.form.elements.nickname;
  nick.value='匿名昵称';
  p.message.value='写到一半';
  await logIn(p,local,identity);
  assert.equal(p.message.value,'写到一半');
  assert.equal(nick.value,identity.login);
  assert.equal(nick.readOnly,false);
  assert.ok(!findClass(p.list,'sj-delete'));
  assert.ok(!findClass(p.shuffle,'sj-owner-face'));
  assert.equal(findClass(p.shuffle,'sj-face').src,avatar);
  nick.value='我的别名';
  findClass(rowFor(p,41),'sj-reply').click();
  p.submit();
  await tick();
  const post=p.calls.at(-1);
  assert.equal(post.method,'POST');
  assert.equal(new Headers(post.options.headers).get('authorization'),'Bearer '+token);
  assert.equal(post.body.replyTo,41);
  assert.equal(post.body.nickname,nick.value);
  for (const k of ['githubId','githubLogin','isOwner','owner','token']) assert.ok(!Object.hasOwn(post.body,k));
  const reply={...post.body,id:42,reply:parent,created:Date.now(),githubId:identity.githubId,githubLogin:identity.login};
  post.reply({item:reply});
  await tick();
  const row=under(p,42,41);
  assert.match(contents(row),/我的别名/);
  assert.ok(!findClass(row,'sj-badge'));
  assert.ok(!findClass(row,'sj-delete'));
  const verified=findClass(row,'sj-github');
  assert.equal(verified.href,'https://github.com/reader-1');
  assert.match(contents(verified),/reader-1/);
  const face=findClass(row,'sj-face');
  assert.equal(face.src,avatar);
  assert.equal(face.referrerPolicy,'no-referrer');
  face.onerror();
  assert.ok(!findClass(row,'sj-face').src?.includes('githubusercontent'));
  const returning=page(topic,true,new Map(local));
  returning.calls.find(c=>c.method==='GET').reply({items:[reply,parent],more:false});
  await tick();
  request(returning,'status').reply({...identity,expiresIn:3600});
  await tick();
  assert.equal(returning.form.elements.nickname.value,identity.login);
  assert.ok(!findClass(returning.list,'sj-delete'));
  assert.ok(findClass(under(returning,42,41),'sj-github'));
  returning.message.value='过期后保留草稿';
  returning.submit();
  await tick();
  const expired=returning.calls.at(-1),count=returning.calls.length;
  assert.equal(new Headers(expired.options.headers).get('authorization'),'Bearer '+token);
  expired.reply({error:'请重新登录。'},401);
  await tick();
  assert.equal(returning.calls.length,count,'Never retry an authenticated comment anonymously');
  assert.equal(returning.message.value,'过期后保留草稿');
  assert.match(contents(returning.login),/GitHub\s*登录/);
  p.login.click();
  await tick();
  request(p,'logout').reply({ok:true});
  await tick();
  assert.ok(!local.has(key));
  assert.equal(nick.value,'匿名昵称');
  assert.equal(p.shuffle.disabled,false);
  assert.equal(p.browse.hidden,false);
  assert.match(contents(p.login),/GitHub\s*登录/);
  assert.ok(findClass(under(p,42,41),'sj-github'));
  p.message.value='匿名也可以发表';
  p.submit();
  await tick();
  const anon=p.calls.at(-1);
  assert.equal(anon.method,'POST');
  assert.equal(new Headers(anon.options.headers).has('authorization'),false);
  assert.equal(anon.body.nickname,'匿名昵称');
  anon.reply({item:{...anon.body,id:43,created:Date.now()}});
  await tick();
  assert.ok(!findClass(under(p,43),'sj-github'));
  p.verifyRoutes();
  returning.verifyRoutes();
  console.log('PASS GitHub: optional login, editable nickname, signed reply, profile link, avatar fallback, logout, anonymous post');
}
(async () => {
  await check('notes/guestbook',false);
  await check('notes/reopening',true);
  await check('notes/tool-quicktype',false);
  await check('notes/tool-zhixu',true);
  await checkRoutes(false);
  await checkRoutes(true);
  await checkSlowRoutes();
  await checkStaleReads();
  await checkReadErrors();
  await checkReplies();
  await checkPagination();
  await checkLinks();
  await checkLinkErrors();
  await checkOwner();
  await checkGitHub();
  await checkBrowserMarks();
})().catch(err => { console.error(err); process.exitCode = 1; });

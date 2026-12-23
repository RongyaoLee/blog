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
  disabled = false; hidden = false; draws = [];
  constructor(tag) { super(); this.tag = tag; }
  append(...nodes) {
    for(const node of nodes) if (node instanceof Element) node.parentElement=this;
    this.children.push(...nodes);
  }
  prepend(...nodes) { this.children.unshift(...nodes); }
  replaceChildren(...nodes) { this.children = []; this.textContent=''; this.append(...nodes); }
  remove() {
    if (this.parentElement) this.parentElement.children=this.parentElement.children.filter(n=>n!==this);
  }
  setAttribute(name, value) { this[name] = value; }
  after() {}
  scrollIntoView() {}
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
const primary = 'https://shuijing.win', secondary = 'https://backup.example';
function page(topic, hasBackup = false, local = new Map()) {
  const window = new EventTarget(), document = new EventTarget();
  window.location = new URL(primary);
  const localStorage = {
    getItem:key=>local.get(key)??null, setItem:(key,value)=>local.set(key,String(value)),
    removeItem:key=>local.delete(key)
  };
  const area = new Element(), form = new Element(), message = new Element();
  const shuffle = new Element(), send = new Element(), more = new Element();
  const notice = new Element(), result = new Element(), list = new Element();
  const gallery = new Element(), browse = new Element(), styles = new Element();
  gallery.hidden = form.hidden = more.hidden = true;
  const login = new Element('button'), panel = new Element(), undo = new Element();
  const identity = new Element(), tip = new Element();
  panel.hidden = undo.hidden = true;
  area.dataset = {topic,api:'/api/comments',portraits:'portraits.webp',extras:'extras.webp',anime:'anime.webp',special:'special.webp',ownerAvatar:'owner.webp'};
  if (hasBackup) area.dataset.secondary = secondary;
  document.querySelector = key => key === '.comments[data-api]' ? area : null;
  document.createElement = tag => new Element(tag);
  area.querySelector = key => ({form,'.thread':list,'.sj-more':more,'.sj-notice':notice,'.sj-result':result,
    '.sj-login':login,'.sj-owner-panel':panel,'.sj-undo':undo})[key];
  form.querySelector = key => ({'.sj-shuffle':shuffle,'[type="submit"]':send,'.sj-browse':browse,'#sj-avatars':gallery,'.sj-styles':styles,
    '.sj-identity':identity,'#sj-avatar-tip':tip})[key];
  form.elements = {message,nickname:new Element(),website:new Element()};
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
      if (!url.searchParams.has('owner')) assert.equal(url.searchParams.get('topic'),topic);
      assert.equal(url.pathname,local ? '/api/comments' : '/comments');
      assert.equal(options.mode,local ? 'same-origin' : 'cors');
      assert.equal(options.redirect,'error');
      assert.equal(options.credentials,'omit');
    }
  }
  let random = 100;
  const crypto = { getRandomValues(a) { a[0] = random += 42; return a; } };
  vm.runInNewContext(source, {window,document,location:window.location,URL,AbortController,Event,FormData,fetch,crypto,
    sessionStorage:storage,localStorage,
    setTimeout(fn) { timers.add(fn); return fn; }, clearTimeout(fn) { timers.delete(fn); }
  }, {filename:'comments.js'});
  assert.equal(form.hidden,false);
  const reads = calls.filter(c => !c.url.searchParams.has('owner'));
  assert.equal(reads.length,1);
  assert.equal(reads[0].method,'GET');
  assert.equal(reads[0].url.origin,primary);
  if(!local.has('sj:owner:v1')) assert.equal(calls.length,1);
  verifyRoutes();
  assert.match(notice.textContent,/读取|加载/);
  const submit = () => form.dispatchEvent(new Event('submit',{cancelable:true}));
  return {window,form,message,shuffle,browse,gallery,styles,send,more,notice,result,list,calls,submit,timers,verifyRoutes,
    login,panel,undo,identity,tip};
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
  assert.equal(portrait(p.list.children[0]),selected);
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
  assert.match(contents(context(restored)),/第一句/);
  const retry = post(restored);
  assert.equal(retry.body.replyTo,11);
  retry.reply({item:{...retry.body,id:13,created:Date.now(),reply:parent}});
  await tick();
  inactive(restored);
  assert.equal(restored.message.value,'');
  inactive(page(topic));
  const row = restored.list.children[0];
  const quote = contents(findClass(row,'sj-quote'));
  assert.match(quote,/测试/);
  assert.match(quote,/第一句/);

  findClass(row,'sj-reply').click();
  active(restored);
  type(restored,'第三句');
  const nested = post(restored);
  assert.equal(nested.body.replyTo,13);
  nested.reply({item:{...nested.body,id:14,created:Date.now(),reply:{id:13}}});
  await tick();
  assert.match(contents(findClass(restored.list.children[0],'sj-quote')),/原评论已不可见/);
  inactive(restored);
  type(restored,'新的普通评论');
  const next = post(restored);
  assert.ok(!Object.hasOwn(next.body,'replyTo'));
  next.reply({item:{...next.body,id:15,created:Date.now()}});
  await tick();
  p.verifyRoutes();
  restored.verifyRoutes();
  console.log('PASS replies: cancel, topic-scoped recovery, quote, nested reply, hidden parent, reset');
}
async function checkOwner() {
  const topic = 'notes/owner', local = new Map(), key = 'sj:owner:v1';
  const token = 'ab'.repeat(32), challenge = 'cd'.repeat(32);
  const visitor = {id:21,nickname:'访客',message:'留言',created:Date.now(),avatar:3};
  const author = {...visitor,id:22,nickname:'shuijing',message:'回复',isOwner:true,reply:visitor};
  const thread = {items:[visitor,author],more:false};
  function request(p,action) {
    const param = ['delete','restore'].includes(action) ? 'moderate' : 'owner';
    const matches = p.calls.filter(c => c.url.searchParams.get(param)===action);
    assert.equal(matches.length,1,action);
    const c = matches[0];
    assert.equal(c.method,'POST');
    assert.equal(c.url.origin,primary);
    assert.equal(c.url.href.includes(token),false);
    const authorization = new Headers(c.options.headers).get('authorization');
    assert.equal(authorization,['start','poll'].includes(action) ? null : 'Bearer '+token);
    return c;
  }
  const p = page(topic,true,local);
  p.calls[0].reply(thread);
  await tick();
  const [row,ownerRow] = p.list.children;
  assert.ok(!findClass(p.list,'sj-delete'));
  assert.ok(!findClass(row,'sj-badge'));
  assert.ok(!findClass(row,'sj-owner-face'));
  const face = findClass(ownerRow,'sj-owner-face');
  assert.equal(face.tag,'img');
  assert.equal(face.src,'owner.webp');
  assert.equal(findClass(ownerRow,'sj-face'),face);
  assert.equal(findClass(ownerRow,'sj-badge').tag,'span');
  assert.equal(p.login.hidden,false);
  p.login.click();
  request(p,'start').reply({challenge,userCode:'ABCD-EFGH',interval:5,expiresIn:900});
  await tick();
  assert.match(contents(p.panel),/ABCD-EFGH/);
  assert.ok(!local.has(key));
  const [poll] = p.timers;
  p.timers.delete(poll);
  poll();
  await tick();
  const pending = request(p,'poll');
  assert.equal(pending.body.challenge,challenge);
  pending.reply({token,expiresIn:3600});
  await tick();
  assert.equal(local.get(key),token);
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
  assert.match(contents(findClass(ownerRow,'sj-quote')),/原评论已不可见/);
  assert.equal(p.undo.hidden,false);
  p.undo.children.find(n=>n.tag==='button').click();
  const restore = request(p,'restore');
  assert.deepEqual(restore.body,{id:21});
  restore.reply({ok:true});
  await tick();
  assert.equal(row.hidden,false);
  assert.equal(p.undo.hidden,true);
  assert.match(contents(findClass(ownerRow,'sj-quote')),/访客/);
  p.verifyRoutes();

  const returning = page(topic,true,local);
  returning.calls.find(c=>c.method==='GET').reply(thread);
  await tick();
  assert.ok(!findClass(returning.list,'sj-delete'));
  request(returning,'status').reply({owner:true,expiresIn:3500});
  await tick();
  assert.ok(findClass(returning.list,'sj-delete'));
  returning.verifyRoutes();
  const expired = page(topic,true,local);
  expired.calls.find(c=>c.method==='GET').reply(thread);
  await tick();
  request(expired,'status').reply({error:'站主登录已失效，请重新登录。'},401);
  await tick();
  assert.ok(!local.has(key));
  assert.ok(!findClass(expired.list,'sj-delete'));
  expired.verifyRoutes();
  console.log('PASS owner: public badge, login, cancel, confirm delete, undo, saved and expired session');
}
(async () => {
  await check('notes/guestbook',false);
  await check('notes/reopening',true);
  await checkRoutes(false);
  await checkRoutes(true);
  await checkReplies();
  await checkOwner();
})().catch(err => { console.error(err); process.exitCode = 1; });

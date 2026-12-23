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
  children = []; style = {}; dataset = {}; value = ''; textContent = '';
  disabled = false; hidden = false; draws = [];
  constructor(tag) { super(); this.tag = tag; }
  append(...nodes) { this.children.push(...nodes); }
  prepend(...nodes) { this.children.unshift(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(name, value) { this[name] = value; }
  after() {}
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
function page(topic) {
  const window = new EventTarget(), document = new EventTarget();
  const area = new Element(), form = new Element(), message = new Element();
  const shuffle = new Element(), send = new Element(), more = new Element();
  const notice = new Element(), result = new Element(), list = new Element();
  const gallery = new Element(), browse = new Element();
  gallery.hidden = form.hidden = more.hidden = true;
  area.dataset = {topic,api:'/api/comments',portraits:'portraits.webp'};
  document.querySelector = key => key === '.comments[data-api]' ? area : null;
  document.createElement = tag => new Element(tag);
  area.querySelector = key => ({form,'.thread':list,'.sj-more':more,'.sj-notice':notice,'.sj-result':result})[key];
  form.querySelector = key => ({'.sj-shuffle':shuffle,'[type="submit"]':send,'.sj-browse':browse,'#sj-avatars':gallery})[key];
  form.elements = {message,nickname:new Element(),website:new Element()};
  class FormData {
    constructor(f) { return Object.entries(f.elements).map(([k,v]) => [k,v.value]); }
  }
  const calls = [], timers = new Set();
  function fetch(url, options) {
    assert.equal(url.origin,'https://journal.example');
    assert.equal(url.pathname,'/api/comments');
    assert.equal(options.mode,'same-origin');
    assert.equal(options.redirect,'error');
    assert.equal(options.credentials,'omit');
    return new Promise((resolve,reject) => {
      options.signal.addEventListener('abort', () => reject(options.signal.reason));
      calls.push({url, method:options.method || 'GET', body:options.body && JSON.parse(options.body),
        reply: data => resolve({ok:true,json:async () => data}), reject});
    });
  }
  let random = 100;
  const crypto = { getRandomValues(a) { a[0] = random += 42; return a; } };
  vm.runInNewContext(source, {window,document,location:{origin:"https://journal.example"},URL,AbortController,Event,FormData,fetch,crypto,
    sessionStorage:storage,localStorage:{getItem:()=>null},
    setTimeout(fn) { timers.add(fn); return fn; }, clearTimeout(fn) { timers.delete(fn); }
  }, {filename:'comments.js'});
  assert.equal(form.hidden,false);
  assert.equal(calls.length,1);
  assert.equal(calls[0].method,'GET');
  assert.equal(calls[0].url.searchParams.get('topic'),topic);
  assert.match(notice.textContent,/读取|加载/);
  const submit = () => form.dispatchEvent(new Event('submit',{cancelable:true}));
  return {window,message,shuffle,browse,gallery,send,more,notice,result,list,calls,submit,timers};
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
  for (let i=1; i<24; ++i) {
    p.shuffle.click();
    seen.add(portrait(p.shuffle));
  }
  assert.equal(seen.size,24);
  p.browse.click();
  assert.equal(p.gallery.hidden,false);
  assert.equal(p.gallery.children.length,24);
  assert.deepEqual(new Set(p.gallery.children.map(portrait)),seen);
  const option = p.gallery.children[offline ? 20 : 1];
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
  console.log('PASS',topic,offline ? 'offline + retry' : 'online','shuffle, timeout, draft, single POST per action, avatar round trip, clear');
}
(async () => {
  await check('notes/guestbook',false);
  await check('notes/reopening',true);
})().catch(err => { console.error(err); process.exitCode = 1; });

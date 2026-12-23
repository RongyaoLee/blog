(() => {
  'use strict';
  const section = document.querySelector('section.comments[data-topic]');
  if (!section) return;
  const area = section.querySelector('.thread');
  const topic = section.dataset.topic;
  const walineBase = ''; // Set only after confirming control of the service and its database.
  const issueTitle = '[评论] /' + topic + '/';
  const repoId = 581425922;
  const api = 'https://api.github.com';
  const element = (type, text) => {
    const node = document.createElement(type);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const css = element('style', `
    .comments[data-topic]{margin:2.7rem 0 3.4rem;padding:28px 0;border-top:1px solid var(--line,#d9dee6);border-bottom:1px solid var(--line,#d9dee6);font:15px/1.8 var(--sans,system-ui,sans-serif);overflow-wrap:anywhere}
    .comments[data-topic]>h2{margin:0 0 16px;padding:0;font:600 22px/1.4 var(--sans,system-ui,sans-serif);border:none}
    .comments .thread .sj-msg{margin:0 0 18px;padding:0 0 18px;border-bottom:1px solid var(--line,#d9dee6)}
    .comments .thread .sj-msg p{margin:6px 0 0;white-space:pre-wrap;max-height:24rem;overflow:auto}
    .comments .thread .sj-msg time,.comments .sj-info{font-size:13px;color:var(--soft,#596275)}
    .comments .thread .sj-msg time{margin-left:12px}
    .comments .thread .sj-action{display:inline-flex;align-items:center;min-height:40px;margin:10px 0 0 0;font:500 15px/1.5 var(--sans,system-ui,sans-serif);color:var(--accent,#304fe0);background:none;cursor:pointer;border:0}
    .comments .thread .sj-action:hover{text-decoration:underline;text-underline-offset:4px}
  `);
  document.head.append(css);
  const status = element('p', '正在读取评论…');
  status.className = 'sj-info';
  status.setAttribute('role','status');
  const list = element('div');
  const actions = element('div');
  area.replaceChildren(list, status, actions);

  function link(caption, href) {
    const action = element('a', caption + ' ↗');
    action.href = href;
    action.target = '_blank';
    action.rel = 'noopener noreferrer';
    action.className = 'sj-action';
    actions.replaceChildren(action);
  }

  async function get(path) {
    const response = await fetch(api + path, {
      credentials:'omit', referrerPolicy:'no-referrer',
      signal:AbortSignal.timeout(9000), headers:{Accept:'application/vnd.github.text+json'}
    });
    if (!response.ok) throw Error('GitHub unavailable');
    return response.json();
  }

  function render(message, ownerId) {
    const text = message.body_text ?? message.body;
    if (!text || !text.trim()) return;
    const row = element('div');
    row.className = 'sj-msg';
    const name = message.user?.id === ownerId ? 'Shuijing' : message.user?.login || '读者';
    const date = element('time', message.created_at.slice(0,10).replaceAll('-', '.'));
    date.dateTime = message.created_at;
    row.append(element('strong', name), date, element('p', text));
    list.append(row);
  }

  async function github() {
    const repo = await get('/repositories/' + repoId);
    if (repo.id !== repoId || !repo.has_issues || !/^[\w.-]+\/[\w.-]+$/.test(repo.full_name)) throw Error();
    const base = 'https://github.com/' + repo.full_name + '/issues';
    link('在 GitHub 上查看讨论', base);
    const endpoint = '/repos/' + repo.full_name + '/issues';
    let issue;
    // Always use the earliest thread with this exact permalink. Ignore pull requests.
    for (let page=1; !issue; page++) {
      const issues = await get(endpoint + '?state=all&sort=created&direction=asc&per_page=100&page=' + page);
      issue = issues.find(i => !i.pull_request && i.title === issueTitle);
      if (issues.length < 100) break;
      if (!issue && page >= 10) throw Error('Too many pages');
    }
    if (!issue) {
      status.textContent = '还没有评论。登录 GitHub 后，保留预填标题并在正文里写下留言。评论会公开显示。';
      link('写下第一条评论', base + '/new?title=' + encodeURIComponent(issueTitle));
      return;
    }
    const url = base + '/' + issue.number;
    const closed = issue.locked || issue.state === 'closed';
    link(closed ? '查看原讨论' : '在 GitHub 上留言', url + (closed ? '' : '#issuecomment-new'));
    render(issue, repo.owner.id);
    if (issue.comments) {
      const replies = await get(endpoint + '/' + issue.number + '/comments?per_page=100');
      replies.forEach(item => render(item, repo.owner.id));
    }
    status.textContent = (issue.comments > 100 ? '完整对话见 GitHub。' : '') +
      (closed ? '本篇评论已关闭。' : '留言需登录 GitHub，发布后会在这里公开显示。');
  }

  async function waline() {
    const assets = 'https://unpkg.com/@waline/client@v3/dist/';
    const style = element('link');
    style.rel = 'stylesheet';
    style.href = assets + 'waline.css';
    document.head.append(style);
    const {init} = await import(assets + 'waline.js');
    init({el:list, serverURL:walineBase, path:encodeURI('/' + topic + '/'),
          lang:'zh-CN', dark:'html[data-mode="dark"]', login:'enable',
          pageview:false, reaction:false, emoji:false, imageUploader:false});
    status.textContent = '';
  }

  async function start() {
    actions.replaceChildren();
    list.replaceChildren();
    status.textContent = '正在读取评论…';
    try {
      if (walineBase) await waline();
      else await github();
    } catch {
      status.textContent = '暂时无法读取全部评论。';
      if (!walineBase && !actions.childElementCount && /^[\w-]+\.github\.io$/i.test(location.hostname)) {
        link('打开 GitHub 讨论列表', 'https://github.com/' + location.hostname.split('.')[0] + '/blog/issues');
      }
      const retry = element('button','重新加载');
      retry.type = 'button';
      retry.className = 'sj-action';
      retry.style.marginRight = '18px';
      retry.onclick = start;
      actions.prepend(retry);
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      observer.disconnect();
      start();
    }, {rootMargin:'240px'});
    observer.observe(section);
  } else start();
})();

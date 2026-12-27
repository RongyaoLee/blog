// Article-only enhancements. Preserve normal fragment links, including #comments.
(() => {
  const prose = document.querySelector('article.reading[data-progress]:not(.tool-detail) > .prose');
  if (!prose) return;
  const blocks = [...prose.children];
  const images = [...prose.querySelectorAll('img')];
  const length = prose.textContent.replace(/\s+/g, '').length;
  const create = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };

  // Imported posts also use standalone bold lines, numbered parts and Q&A.
  function heading(node) {
    const t = node.textContent.trim();
    if (node.matches('h2,h3')) return t;
    if (!node.matches('p')) return '';
    const question = t.match(/^Q[.：:]\s*([^？?\n]{1,48}[？?])/i);
    if (question) return question[1];
    const numbered = t.match(/^\d{1,2}、[^。\n]{2,32}(?=。|$)/);
    if (numbered) return numbered[0];
    if (t.length > 36) return '';
    if (node.firstElementChild?.matches('strong') && node.firstElementChild.textContent.trim() === t) return t;
    if (/^(?:Part\s*\d+[:：]|细节\s*\d+|\d+\.[^\d\s]|.*全文[:：]?$)/i.test(t)) return t;
    return '';
  }
  let sections = blocks.map(node => [node, heading(node)]).filter(([,label]) => label);
  const figures = sections.length < 2 && images.length >= 4;
  if (figures) sections = images.map((node, i) => [node, '图 ' + (i+1)]);
  if (sections.length < 2 && length < 600) return;

  const tools = create('div');
  tools.className = 'sj-reader';
  if (sections.length >= 2) {
    const index = create('details');
    const summary = create('summary', figures ? '插图索引' : '文章目录');
    summary.append(create('small', sections.length + (figures ? ' 张' : ' 节')));
    const items = create('div');
    items.className = figures ? 'sj-reader-images' : 'sj-reader-sections';
    sections.forEach(([node, label], i) => {
      if (!node.id) node.id = (figures ? 'fig-' : 'part-') + (i+1);
      if (!node.hasAttribute('tabindex')) node.tabIndex = -1;
      node.classList.add('sj-reader-target');
      const link = create('a', label);
      link.href = '#' + encodeURIComponent(node.id);
      items.append(link);
    });
    index.append(summary, items);
    tools.append(index);
  }

  // Remember a paragraph and a fraction of it, not a scroll offset that breaks
  // after rotation, font changes, image resizing or a longer comment thread.
  const key = 'sj-read:' + location.pathname;
  const revision = blocks.length + '-' + length;
  let resume;
  function refreshResume() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
    if (location.hash || saved?.rev !== revision || !Number.isInteger(saved.index) ||
        !blocks[saved.index] || !Number.isFinite(saved.at) || saved.at < 0 || saved.at > 1 ||
        !Number.isInteger(saved.percent) || saved.percent <= 0 || saved.percent >= 100) {
      resume?.remove();
      resume = null;
      if (!tools.childElementCount) tools.remove();
      return;
    }
    if (!resume) {
      resume = create('button');
      resume.type = 'button';
      resume.title = '回到这台设备上次读到的位置';
      tools.append(resume);
    }
    resume.textContent = '继续阅读 · ' + saved.percent + '%';
    resume.onclick = () => {
      const block = blocks[saved.index];
      const box = block.getBoundingClientRect();
      if (!block.hasAttribute('tabindex')) block.tabIndex = -1;
      block.focus({preventScroll:true});
      window.scrollBy({top:box.top + box.height * saved.at - 24, behavior:'instant'});
    };
    if (!tools.isConnected) prose.before(tools);
  }
  if (tools.childElementCount) prose.before(tools);
  refreshResume();
  // A tab restored from the back/forward cache retains its previous DOM.
  // Refresh the control without taking focus or moving to the saved position.
  window.addEventListener('pageshow', e => { if (e.persisted) refreshResume(); });
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) refreshResume(); });

  // No per-scroll layout reads or writes. A comment deep-link must not wipe a
  // bookmark, and simply opening the page again must not reset it to zero.
  function save() {
    const rect = prose.getBoundingClientRect();
    const viewport = window.innerHeight;
    if (!viewport || rect.height < viewport * 1.5 || rect.top > -160) return;
    if (/^#comment(?:s$|-)/.test(location.hash) && rect.bottom <= viewport + 12) return;
    try {
      if (rect.bottom <= viewport + 12) {
        localStorage.removeItem(key);
        return;
      }
      const index = blocks.findIndex(node => node.getBoundingClientRect().bottom > 0);
      if (index === -1) return;
      const box = blocks[index].getBoundingClientRect();
      const at = Math.max(0, -box.top / Math.max(1,box.height));
      const percent = Math.max(1, Math.min(99, Math.round(-100 * rect.top / (rect.height - viewport))));
      localStorage.setItem(key, JSON.stringify({rev:revision, index, at, percent}));
    } catch { /* Storage is optional. */ }
  }
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
})();

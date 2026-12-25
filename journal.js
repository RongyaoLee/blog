(() => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = () => root.dataset.mode ? root.dataset.mode === 'dark' : system.matches;
  function themeLabel() {
    const label = dark() ? '切换为浅色' : '切换为深色';
    $('#mode').title = label;
    $('#mode').setAttribute('aria-label',label);
  }
  $('#mode').onclick = () => {
    root.dataset.mode = dark() ? 'light' : 'dark';
    try { localStorage.setItem('sj-theme', root.dataset.mode) } catch {}
    themeLabel();
  };
  system.addEventListener('change',themeLabel);
  themeLabel();
  const filters=$('.filters');
  if(filters){
    filters.parentElement.hidden=false;
    filters.addEventListener('click',e=>{
      const option=e.target.closest('[data-filter]');
      if(!option)return;
      for(const button of filters.querySelectorAll('button'))
        button.setAttribute('aria-pressed',String(button===option));
      for(const item of document.querySelectorAll('.feature'))
        item.hidden=Boolean(option.dataset.filter && item.dataset.kind!==option.dataset.filter);
    });
  }
  const dialog = $('#search'), input = $('#query'), hits = $('.hits');
  const indexUrl = document.currentScript.dataset.index;
  const hint = $('.hint');
  let loading = false;
  const clean = s => s.normalize('NFKC').replace(/\s/g,'').toLowerCase();
  function results() {
    const entries = window.journalData;
    if (!Array.isArray(entries)) return;
    const term=clean(input.value);
    const matches=entries.filter(p => !term || clean(p.title+p.cat+p.date+p.text).includes(term));
    hint.textContent=term ? (matches.length ? '找到 '+matches.length+' 条结果' : '没有找到相关文章，试试别的词。') : '文章与旧站存档';
    hits.replaceChildren(...matches.map(p => {
      const a=document.createElement('a'), tag=document.createElement('small');
      a.href=document.body.dataset.root+p.url;
      a.textContent=p.title;
      tag.textContent=p.cat;
      a.append(tag);
      return a;
    }));
    hits.scrollTop=0;
  }
  function loadIndex() {
    if (Array.isArray(window.journalData)) return results();
    if (loading) return;
    loading = true;
    hint.textContent = '正在加载文章索引…';
    hits.replaceChildren();
    const script = document.createElement('script');
    script.src = indexUrl;
    script.onload = script.onerror = () => {
      script.remove();
      loading = false;
      if (!dialog.open) return;
      if (Array.isArray(window.journalData)) return results();
      hint.textContent = '文章索引加载失败。';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '重新加载';
      retry.onclick = () => { input.focus(); loadIndex(); };
      hits.replaceChildren(retry);
    };
    document.head.append(script);
  }
  const open=()=>{
    input.value='';
    dialog.showModal();
    input.focus();
    loadIndex();
  };
  $('#find').onclick=open;
  $('#close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  });
  input.addEventListener('input',results);
  input.addEventListener('keydown',e=>{
    if(e.isComposing) return;
    if(e.key==='Enter') hits.firstElementChild?.click();
    if(e.key==='ArrowDown') {e.preventDefault(); hits.firstElementChild?.focus()}
  });
  hits.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown') {e.preventDefault();e.target.nextElementSibling?.focus()}
    if(e.key==='ArrowUp') {e.preventDefault();(e.target.previousElementSibling||input).focus()}
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open||document.querySelector('dialog[open]')||e.isComposing||e.target.closest('textarea,input,[contenteditable]')) return;
    if((e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)||((e.ctrlKey||e.metaKey)&&e.key==='k')){
      e.preventDefault();open();
    }
  });

  // Top reading progress bar on article & tool guide pages.
  const reading = $('article.reading[data-progress]');
  if (reading) {
    const bar = document.createElement('div');
    bar.className = 'read-bar';
    bar.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('span');
    bar.append(fill);
    document.body.prepend(bar);
    let raf = 0;
    const sync = () => {
      raf = 0;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = max > 120 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.classList.toggle('active', ratio > 0.01);
      fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(sync); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    sync();
  }

  // Zero-dependency click-to-zoom image lightbox for prose & tool screenshots.
  const zoomImgs = [...document.querySelectorAll('.prose img, .zhixu-gallery img, .qt-shot img')];
  if (zoomImgs.length) {
    let lb, lbImg, lbCap, lbCount, lbPrev, lbNext, cur = 0, touchX = 0;
    const captionFor = img => {
      const fig = img.closest('figure');
      const fc = fig ? fig.querySelector('figcaption') : null;
      return (fc && fc.textContent.trim()) || img.alt || '';
    };
    const render = idx => {
      cur = (idx + zoomImgs.length) % zoomImgs.length;
      const target = zoomImgs[cur];
      lbImg.src = target.currentSrc || target.src;
      lbImg.alt = target.alt || '';
      const cap = captionFor(target);
      lbCap.textContent = cap;
      lbCap.hidden = !cap;
      lbCount.textContent = zoomImgs.length > 1 ? (cur + 1) + ' / ' + zoomImgs.length : '';
      lbPrev.hidden = lbNext.hidden = zoomImgs.length <= 1;
    };
    const ensure = () => {
      if (lb) return lb;
      lb = document.createElement('dialog');
      lb.className = 'sj-lightbox';
      lb.setAttribute('aria-label', '图片预览');
      lb.innerHTML =
        '<div class="sj-lb-top"><span class="sj-lb-count"></span><button type="button" class="sj-lb-close" aria-label="关闭预览">×</button></div>' +
        '<div class="sj-lb-stage">' +
        '<button type="button" class="sj-lb-nav sj-lb-prev" aria-label="上一张">‹</button>' +
        '<img class="sj-lb-img" alt="">' +
        '<button type="button" class="sj-lb-nav sj-lb-next" aria-label="下一张">›</button>' +
        '</div>' +
        '<p class="sj-lb-cap"></p>';
      document.body.append(lb);
      lbImg = lb.querySelector('.sj-lb-img');
      lbCap = lb.querySelector('.sj-lb-cap');
      lbCount = lb.querySelector('.sj-lb-count');
      lbPrev = lb.querySelector('.sj-lb-prev');
      lbNext = lb.querySelector('.sj-lb-next');
      lb.querySelector('.sj-lb-close').onclick = () => lb.close();
      lbPrev.onclick = () => render(cur - 1);
      lbNext.onclick = () => render(cur + 1);
      lb.addEventListener('click', e => {
        if (e.target === lb || e.target.classList.contains('sj-lb-stage')) lb.close();
      });
      lb.addEventListener('keydown', e => {
        if (zoomImgs.length <= 1) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); render(cur - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); render(cur + 1); }
      });
      lb.addEventListener('touchstart', e => {
        if (e.touches.length === 1) touchX = e.touches[0].clientX;
      }, { passive: true });
      lb.addEventListener('touchend', e => {
        if (zoomImgs.length <= 1 || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 45) render(cur + (dx < 0 ? 1 : -1));
      }, { passive: true });
      return lb;
    };
    zoomImgs.forEach((img, i) => {
      img.dataset.zoomable = '';
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      if (!img.title) img.title = '点击放大查看';
      const show = () => { ensure(); render(i); lb.showModal(); };
      img.addEventListener('click', show);
      img.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); }
      });
    });
  }

  // Pixel Clap / Like micro-interaction with crisp pixel-particle bursts.
  const clapBtn = $('.sj-clap[data-clap]');
  if (clapBtn) {
    const key = 'sj:clap:' + clapBtn.dataset.clap;
    const numEl = clapBtn.querySelector('.sj-clap-num');
    const labelEl = clapBtn.querySelector('.sj-clap-label');
    const noteEl = clapBtn.parentElement.querySelector('.sj-clap-note');
    const MAX = 50;
    const colors = ['#3452ce', '#ffcb52', '#ef5b6c', '#4cd99c', '#7c63e6', '#38bdf8'];
    let count = 0;
    try {
      const saved = parseInt(localStorage.getItem(key) || '0', 10);
      if (Number.isFinite(saved) && saved > 0) count = Math.min(MAX, saved);
    } catch {}
    const paint = (justClicked) => {
      clapBtn.setAttribute('aria-pressed', String(count > 0));
      clapBtn.classList.toggle('is-liked', count > 0);
      numEl.hidden = count === 0;
      numEl.textContent = '+' + count;
      labelEl.textContent = count >= MAX ? '满星喜欢' : count > 0 ? '已喜欢' : '喜欢这篇';
      if (!justClicked) return;
      if (count === 1) noteEl.textContent = '谢谢你的喜欢 ✦ 可以连点拍手哦';
      else if (count < 10) noteEl.textContent = '连击 +' + count + '，开心收下！';
      else if (count < 25) noteEl.textContent = '收到满满的鼓励 ✨ (+' + count + ')';
      else if (count < MAX) noteEl.textContent = '超级喜欢！掌声不停 🎉 (+' + count + ')';
      else noteEl.textContent = '满星 50 拍达成 ★ 非常感谢看到最后！';
    };
    const burst = () => {
      if (reduced.matches || typeof Element.prototype.animate !== 'function') return;
      const rect = clapBtn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      for (let i = 0; i < 10; i++) {
        const dot = document.createElement('span');
        dot.className = 'sj-spark';
        const size = 4 + (i % 3) * 2;
        dot.style.width = size + 'px';
        dot.style.height = size + 'px';
        dot.style.left = cx + 'px';
        dot.style.top = cy + 'px';
        dot.style.background = colors[i % colors.length];
        document.body.append(dot);
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.45;
        const dist = 34 + Math.random() * 34;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 14;
        const anim = dot.animate([
          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
          { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px),calc(-50% + ' + dy.toFixed(1) + 'px)) scale(0.4)', opacity: 0 }
        ], { duration: 480 + (i % 4) * 55, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
        anim.onfinish = () => dot.remove();
      }
    };
    paint(false);
    clapBtn.addEventListener('click', () => {
      if (count < MAX) {
        count += 1;
        try { localStorage.setItem(key, String(count)); } catch {}
      }
      clapBtn.classList.remove('is-pop');
      void clapBtn.offsetWidth;
      clapBtn.classList.add('is-pop');
      paint(true);
      burst();
    });
  }

  // One-click copy helper (used on /friends/ for blog exchange card).
  for (const btn of document.querySelectorAll('[data-copy-text]')) {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copyText;
      const status = btn.parentElement.querySelector('[role="status"]');
      try {
        await navigator.clipboard.writeText(text);
        if (status) status.textContent = '已复制本站信息，去交换友链吧 ✓';
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.append(ta);
        ta.select();
        try {
          document.execCommand('copy');
          if (status) status.textContent = '已复制本站信息 ✓';
        } catch {
          if (status) status.textContent = '请手动选中上方文字复制。';
        }
        ta.remove();
      }
    });
  }
})();

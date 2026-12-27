(() => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = () => root.dataset.mode ? root.dataset.mode === 'dark' : system.matches;
  function themeLabel() {
    const label = dark() ? '切换为浅色' : '切换为深色';
    const chrome = $('meta[name="theme-color"]');
    if(chrome) chrome.content = dark()?'#131417':'#f4f5f8';
    $('#mode').title = label;
    $('#mode').setAttribute('aria-label',label);
  }
  // Commit the last intent even when a second tap arrives before snapshot capture.
  const mode = $('#mode');
  let pendingTheme = null;
  function setTheme(value) {
    root.dataset.mode = value;
    try { localStorage.setItem('sj-theme', value) } catch {}
    themeLabel();
  }
  function endReveal() {
    if(!pendingTheme) return;
    const {transition,value} = pendingTheme;
    pendingTheme = null;
    transition.skipTransition();
    delete root.dataset.reveal;
    setTheme(value);
  }
  mode.onclick = () => {
    const value = (pendingTheme ? pendingTheme.value === 'dark' : dark()) ? 'light' : 'dark';
    if(pendingTheme || reduced.matches || !document.startViewTransition) {
      endReveal();
      setTheme(value);
      return;
    }
    const r=mode.getBoundingClientRect();
    const x=r.left+r.width/2, y=r.top+r.height/2;
    const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    root.style.setProperty('--reveal-origin',x+'px '+y+'px');
    root.style.setProperty('--reveal-size',Math.ceil(radius+2)+'px');
    root.dataset.reveal='';
    try {
      const job = {value};
      pendingTheme = job;
      job.transition = document.startViewTransition(() => {
        if(pendingTheme===job) setTheme(value);
      });
      const cleanup = () => {
        if(pendingTheme!==job) return;
        pendingTheme=null;
        delete root.dataset.reveal;
        if(root.dataset.mode!==value) setTheme(value);
      };
      job.transition.finished.then(cleanup,cleanup);
    } catch {
      pendingTheme=null;
      delete root.dataset.reveal;
      setTheme(value);
    }
  };
  window.addEventListener('pagehide',endReveal);
  window.addEventListener('pageshow',e=>{
    if(!e.persisted) return;
    // A cached page may predate a theme change made on the next page.
    try {
      const value=localStorage.getItem('sj-theme');
      if(value==='light'||value==='dark') root.dataset.mode=value;
    } catch {}
    themeLabel();
  });
  reduced.addEventListener('change',endReveal);
  system.addEventListener('change',themeLabel);
  themeLabel();
  const filters=$('.filters');
  const subject=$('#subject');
  if(filters || subject){
    const cards=[...document.querySelectorAll('.feature')];
    const running=new Map();
    function stopCards(){
      for(const anim of running.values()) anim.cancel();
      running.clear();
    }
    function updateCards(accept,animate=true){
      stopCards();
      const motion=animate && !reduced.matches && typeof cards[0]?.animate==='function';
      // Compare display order, not DOM position. Cards staying in place stay still.
      let oldIndex=0, index=0;
      const changed=[];
      for(const card of cards){
        const before=card.hidden ? -1 : oldIndex++;
        card.hidden=!accept(card);
        if(card.hidden) continue;
        if(motion && index!==before) changed.push(card);
        index++;
      }
      if(motion){
        // Measure after all writes. Never animate the whole offscreen catalogue.
        const visible=changed.filter(card=>{
          const r=card.getBoundingClientRect();
          return r.bottom>0 && r.top<window.innerHeight;
        });
        visible.forEach((card,i)=>{
          const anim=card.animate(
            [{opacity:.28,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],
            {duration:215,delay:Math.min(3,i)*24,fill:'backwards',easing:'cubic-bezier(.2,.72,.22,1)'}
          );
          running.set(card,anim);
          anim.onfinish=()=>{if(running.get(card)===anim)running.delete(card)};
        });
      }
      return index;
    }
    if(filters){
      const buttons=[...filters.querySelectorAll('button')];
      const browse=$('.browse-all'), label=$('.browse-all span');
      function setKind(url,kind){
        if(kind) url.searchParams.set('kind',kind);
        else url.searchParams.delete('kind');
        return url;
      }
      function showKind(option,animate){
        const kind=option.dataset.filter;
        for(const button of buttons) button.setAttribute('aria-pressed',String(button===option));
        filters.style.setProperty('--slot',buttons.indexOf(option));
        updateCards(card=>!kind || card.dataset.kind===kind,animate);
        if(browse) browse.href=setKind(new URL(browse.href,location.href),kind).href;
        if(label) label.textContent='查看全部'+(kind||'文章');
      }
      function restoreKind(){
        const kind=new URL(location.href).searchParams.get('kind');
        showKind(buttons.find(b=>b.dataset.filter===kind)||buttons[0],false);
      }
      filters.style.setProperty('--slots',buttons.length);
      restoreKind();
      filters.parentElement.hidden=false;
      filters.addEventListener('click',e=>{
        const option=e.target.closest('[data-filter]');
        if(!option || option.getAttribute('aria-pressed')==='true') return;
        showKind(option,true);
        const url=setKind(new URL(location.href),option.dataset.filter);
        try { history.replaceState(history.state,'',url) } catch {}
      });
      window.addEventListener('pageshow',restoreKind);
      window.addEventListener('popstate',restoreKind);
    }
    if(subject){
      const applySubject = animate => {
        const active=subject.value;
        const count=updateCards(card=>!active || card.dataset.subjects.split(' ').includes(active),animate);
        $('#club-count').textContent='共 '+count+' 篇';
      };
      const restoreSubject = () => {
        subject.value=new URL(location.href).searchParams.get('subject') || '';
        if(subject.selectedIndex<0) subject.selectedIndex=0;
        applySubject(false);
      };
      subject.addEventListener('change',()=>{
        applySubject(true);
        const url=new URL(location.href);
        if(subject.value) url.searchParams.set('subject',subject.value);
        else url.searchParams.delete('subject');
        try { history.replaceState(history.state,'',url) } catch {}
      });
      restoreSubject();
      window.addEventListener('pageshow',restoreSubject);
      subject.hidden=false;
    }
    window.addEventListener('pagehide',stopCards);
    reduced.addEventListener('change',stopCards);
  }
  const dialog = $('#search'), input = $('#query'), hits = $('.hits');
  const indexUrl = document.currentScript.dataset.index, hint = $('.hint');
  let loading = false, composing = false, catalogue;
  input.maxLength = 120;
  input.placeholder = '搜索文章、工具与旧博客';
  input.setAttribute('enterkeyhint','search');

  // Preserve original typography while matching case, width and spacing variants.
  const fold = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  function field(s){
    const raw = String(s || '').replace(/\s+/g,' ').trim();
    let key = '', offset = 0;
    const at = [];
    for(const ch of raw){
      const part = fold(ch);
      for(let i=0;i<part.length;i++) at.push(offset);
      key += part;
      offset += ch.length;
    }
    at.push(raw.length);
    return {raw,key,at};
  }
  function article(p){
    if(!p?.title || typeof p.url!=='string' || !/^[\p{L}\d_-][\p{L}\d._/-]*$/u.test(p.url) ||
      p.url.split('/').includes('..')) return null;
    const plain = String(p.text || '').replace(/!\[[^\]]*\]\([^)]*\)/g,' ')
      .replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/^\s*[#>]+\s*/gm,'').replace(/\*{2}|__|\x60/g,'');
    const body = field(plain);
    return {
      title:field(p.title), meta:field([p.cat,p.date].filter(Boolean).join(' · ')),
      url:p.url, body, summary:p.summary ? field(p.summary) : p.url.startsWith('notes/') || p.cat==='旧博客' ? body : null
    };
  }
  // All terms must match, but they need not be adjacent or in the same field.
  function rank(item,words){
    if(!words.length) return 0;
    const {title,body,meta,summary} = item;
    let score = 0;
    for(const word of words){
      if(title.key.includes(word)) score += 20;
      else if(meta.key.includes(word)) score += 5;
      else if(!body.key.includes(word) && !summary?.key.includes(word)) return -1;
    }
    const phrase = words.join('');
    if(title.key===phrase) score += 100;
    else if(title.key.startsWith(phrase)) score += 10;
    else if(title.key.includes(phrase)) score += 8;
    return score;
  }
  function marked(tag,f,words,excerpt=false,focus=words){
    const el = document.createElement(tag);
    const {raw,key,at}=f;
    let lo=0,hi=raw.length;
    if(excerpt){
      const first=Math.min(...focus.map(w=>key.indexOf(w)).filter(i=>i>=0));
      lo=Math.max(0,Math.min(raw.length-54,(at[first]||0)-12));
      hi=Math.min(raw.length,lo+54);
      if(lo && /[\uDC00-\uDFFF]/.test(raw[lo])) lo--;
      if(hi<raw.length && /[\uDC00-\uDFFF]/.test(raw[hi])) hi++;
      if(lo) el.append('…');
    }
    let pos=lo;
    const spans=[];
    for(const w of words){
      let i=key.indexOf(w);
      while(i>=0 && at[i]<hi){
        const end = at[i+w.length];
        if(end>lo) spans.push([at[i],end-(raw[end-1]===' '?1:0)]);
        i=key.indexOf(w,i+w.length);
      }
    }
    spans.sort((a,b)=>a[0]-b[0] || b[1]-a[1]);
    for(const [start,end] of spans){
      if(end<=pos) continue;
      if(pos<start) el.append(raw.slice(pos,start));
      const mark=document.createElement('mark');
      mark.textContent=raw.slice(Math.max(start,pos),Math.min(end,hi));
      el.append(mark);
      pos=end;
    }
    if(pos<hi) el.append(raw.slice(pos,hi));
    if(hi<raw.length) el.append('…');
    return el;
  }
  function results(){
    if(composing || !Array.isArray(window.journalData)) return;
    if(!catalogue) catalogue=window.journalData.map(article).filter(Boolean);
    const words=[...new Set(input.value.trim().split(/\s+/).map(fold).filter(Boolean))];
    const matches=catalogue.map(item=>({item,score:rank(item,words)}))
      .filter(r=>r.score>=0).sort((a,b)=>b.score-a.score);
    hint.textContent=words.length ? (matches.length ? '找到 '+matches.length+' 条结果' : '没有找到结果，试试更短的关键词。') : '用空格分开多个关键词，可同时搜索标题和正文';
    hits.replaceChildren(...matches.map(({item})=>{
      const a=document.createElement('a');
      a.href=document.body.dataset.root+item.url;
      a.append(marked('strong',item.title,words),marked('small',item.meta,words));
      if(words.length){
        const detail=words.filter(w=>!item.title.key.includes(w)&&!item.meta.key.includes(w));
        const context=detail.some(w=>item.body.key.includes(w)) ? item.body : item.summary;
        if(context?.raw && context.key!==item.title.key) a.append(marked('span',context,words,true,detail.length?detail:words));
      }
      return a;
    }));
    hits.scrollTop=0;
  }
  function loadIndex(){
    if(Array.isArray(window.journalData)) return results();
    if(loading) return;
    loading = true;
    hint.textContent = '正在加载文章索引…';
    hits.replaceChildren();
    const script = document.createElement('script');
    script.src = indexUrl;
    script.onload = script.onerror = () => {
      script.remove();
      loading = false;
      if(!dialog.open) return;
      if(Array.isArray(window.journalData)) return results();
      hint.textContent = '文章索引加载失败。';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '重新加载';
      retry.onclick = () => { input.focus(); loadIndex(); };
      hits.replaceChildren(retry);
    };
    document.head.append(script);
  }
  const viewport = window.visualViewport;
  function fitSearch(){
    if(!viewport || !dialog.open) return;
    dialog.style.setProperty('--search-vh',viewport.height+'px');
    dialog.style.setProperty('--search-y',viewport.offsetTop+'px');
  }
  const open=()=>{
    composing=false;
    input.value='';
    dialog.showModal();
    input.focus();
    fitSearch();
    viewport?.addEventListener('resize',fitSearch);
    viewport?.addEventListener('scroll',fitSearch);
    loadIndex();
  };
  $('#find').onclick=open;
  $('#close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    viewport?.removeEventListener('resize',fitSearch);
    viewport?.removeEventListener('scroll',fitSearch);
  });
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  });
  input.addEventListener('compositionstart',()=>{composing=true});
  input.addEventListener('compositionend',()=>{composing=false;results()});
  input.addEventListener('input',e=>{if(!e.isComposing) results()});
  input.addEventListener('keydown',e=>{
    if(composing || e.isComposing || e.keyCode===229) return;
    if(e.key==='Enter'){e.preventDefault();hits.firstElementChild?.click()}
    if(e.key==='ArrowDown'){e.preventDefault();hits.firstElementChild?.focus()}
  });
  hits.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
    if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||input).focus()}
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open||document.querySelector('dialog[open]')||e.isComposing||e.target.closest('textarea,input,select,[contenteditable]')) return;
    if((e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)||((e.ctrlKey||e.metaKey)&&e.key==='k')){
      e.preventDefault();open();
    }
  });

  /* @article-start */
  // Top reading progress bar. End at the last paragraph, before reactions and replies.
  const reading = $('article.reading[data-progress]');
  if (reading) {
    const prose = reading.querySelector('.prose');
    const boundary = reading.querySelector('.sj-clap-wrap, .comments');
    const bar = document.createElement('div'), fill = document.createElement('span');
    bar.className = 'read-bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.append(fill);
    const back = document.createElement('button');
    back.type = 'button';
    back.hidden = true;
    back.className = 'sj-back-top';
    back.setAttribute('aria-label', '回到顶部');
    back.title = '回到顶部';
    back.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14m-7 16V8m-6 6 6-6 6 6"/></svg>';
    const toStart = () => {
      reading.querySelector('.return')?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
    };
    back.onclick = toStart;
    // Reuse the article index on demand without covering the article as it scrolls.
    const index = reading.querySelector('.sj-reader details');
    let drawer, trigger, previousTop, travel=0;
    if (index) {
      trigger=document.createElement('button');
      trigger.type='button';
      trigger.className='sj-index-open';
      trigger.hidden=true;
      trigger.setAttribute('aria-haspopup','dialog');
      trigger.setAttribute('aria-label','打开阅读目录');
      trigger.innerHTML='<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 5h.5M7 5h10M3 10h.5M7 10h10M3 15h.5M7 15h10"/></svg>目录';
      document.body.append(trigger);
      trigger.onclick=()=>{
        if(!drawer){
          drawer=document.createElement('dialog');
          drawer.className='sj-index-sheet sj-reader';
          if(!drawer.showModal){
            drawer=null;
            index.open=true;
            index.querySelector('summary').focus({preventScroll:true});
            index.scrollIntoView({block:'start'});
            return;
          }
          drawer.setAttribute('aria-labelledby','sj-index-heading');
          drawer.innerHTML='<div class="sj-index-bar"><strong id="sj-index-heading"></strong><button type="button">回到顶部</button><button type="button" autofocus aria-label="关闭阅读目录">×</button></div>';
          const list=index.querySelector('div').cloneNode(true);
          drawer.querySelector('strong').textContent=list.classList.contains('sj-reader-images')?'插图索引':'文章目录';
          const [topButton,closeButton]=drawer.querySelectorAll('button');
          topButton.onclick=()=>{drawer.close();toStart()};
          closeButton.onclick=()=>drawer.close();
          list.onclick=e=>{
            if(!e.target.closest('a')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
            drawer.close();
            resetTravel();
          };
          drawer.onclick=e=>{
            if(e.target!==drawer)return;
            const r=drawer.getBoundingClientRect();
            if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)drawer.close();
          };
          drawer.append(list);
          document.body.append(drawer);
        }
        let active;
        for(const link of drawer.querySelectorAll('a')){
          link.removeAttribute('aria-current');
          const section=document.getElementById(link.hash.slice(1));
          if(section && section.getBoundingClientRect().top<=window.innerHeight*.28)active=link;
        }
        active?.setAttribute('aria-current','location');
        drawer.showModal();
        drawer.querySelector('div:last-child').scrollTop=0;
        active?.scrollIntoView({block:'nearest'});
      };
    }
    document.body.prepend(bar);
    document.body.append(back);
    // A fragment jump or history restoration is not a reverse scroll gesture.
    function resetTravel(){
      previousTop=undefined;
      travel=0;
      if(trigger) trigger.hidden=true;
    }
    let raf = 0;
    const sync = () => {
      raf = 0;
      const rect = reading.getBoundingClientRect();
      const end = prose ? prose.getBoundingClientRect().bottom :
        (boundary ? boundary.getBoundingClientRect().top : rect.bottom);
      const range = end - rect.top - window.innerHeight;
      const ratio = range > 0 ? Math.max(0, Math.min(1, -rect.top / range)) : 0;
      bar.classList.toggle('active', ratio > .001);
      fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      const delta=rect.top-(previousTop??rect.top);
      previousTop=rect.top;
      const compact=root.clientWidth-rect.right<64;
      const inArticle=compact && -rect.top>window.innerHeight*.6 && end>window.innerHeight*.55;
      // Ignore tiny scroll reversals. Only surface a compact control on the way back up.
      if(!inArticle) travel=0;
      else if(!drawer?.open) travel=Math.min(40,Math.max(0,travel+delta));
      const visible=inArticle && (travel>=32 || (travel>12 && !(trigger||back).hidden));
      if(trigger)trigger.hidden=!visible;
      back.hidden=compact ? !!trigger || !visible : -rect.top<window.innerHeight;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(sync); };
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',queue,{passive:true});
    window.addEventListener('pageshow',()=>{resetTravel();queue()});
    window.addEventListener('hashchange',()=>{resetTravel();queue()});
    reading.addEventListener('load',queue,true);
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(queue);
      observer.observe(reading);
      if (prose) observer.observe(prose);
    }
    sync();
  }

  // An image has a fitted size, then a user-controlled scale and translation.
  // Coordinates are measured from the centre of the stage, in CSS pixels.
  const zoomImgs = [...document.querySelectorAll('.prose img, .zhixu-gallery img, .qt-shot img')]
    .filter(img => !img.closest('a,button'));
  if (zoomImgs.length) {
    let viewer;
    function createViewer() {
      const lb = document.createElement('dialog');
      lb.className = 'sj-lightbox';
      lb.setAttribute('aria-label','图片预览');
      lb.innerHTML =
        '<div class="sj-lb-top"><span class="sj-lb-count" aria-live="polite"></span>' +
        '<div class="sj-lb-scale"><button type="button" aria-label="缩小图片">−</button>' +
        '<button type="button" aria-label="适应屏幕" title="适应屏幕">100%</button>' +
        '<button type="button" aria-label="放大图片">+</button></div>' +
        '<button type="button" autofocus class="sj-lb-close" aria-label="关闭预览">×</button></div>' +
        '<div class="sj-lb-stage"><img class="sj-lb-img" draggable="false" alt="">' +
        '<span class="sj-lb-status" role="status"></span></div>' +
        '<div class="sj-lb-bottom"><button type="button" class="sj-lb-nav sj-lb-prev" aria-label="上一张">‹</button>' +
        '<p class="sj-lb-cap"></p><button type="button" class="sj-lb-nav sj-lb-next" aria-label="下一张">›</button></div>';
      document.body.append(lb);
      const part = name => lb.querySelector('.sj-lb-'+name);
      const stage = part('stage'), image = part('img'), caption = part('cap');
      const [minus,fit,plus] = part('scale').querySelectorAll('button');
      const status = part('status'), prev = part('prev'), next = part('next');
      const pointers = new Map();
      let index = 0, scale = 1, x = 0, y = 0, w = 0, h = 0, limit = 8;
      let start, moved, multi, lastTap, opener;
      const clamp = (p,bound) => Math.max(-bound,Math.min(bound,p));
      function paint() {
        x = clamp(x, Math.max(0,(w*scale-stage.clientWidth)/2));
        y = clamp(y, Math.max(0,(h*scale-stage.clientHeight)/2));
        image.style.transform = 'translate('+x+'px,'+y+'px) scale('+scale+')';
        stage.classList.toggle('is-zoomed',scale > 1);
        fit.textContent = Math.round(scale*100)+'%';
        minus.disabled = scale <= 1;
        plus.disabled = !w || scale >= limit;
      }
      function resize() {
        if (!lb.open || !image.complete || !image.naturalWidth) return;
        const factor = Math.min(1,(stage.clientWidth-12)/image.naturalWidth,
          (stage.clientHeight-8)/image.naturalHeight);
        if (factor <= 0) return;
        w = image.naturalWidth*factor; h = image.naturalHeight*factor;
        image.style.width = w+'px'; image.style.height = h+'px';
        // Long question sheets may need more than 8× to reach native resolution.
        limit = Math.max(8,Math.ceil(1/factor));
        scale = Math.min(scale,limit);
        status.hidden = true;
        image.hidden = false;
        paint();
      }
      function zoom(value,from=[0,0],to=from) {
        if (!w) return;
        const z = Math.max(1,Math.min(limit,value));
        x = to[0] - (from[0]-x)*z/scale;
        y = to[1] - (from[1]-y)*z/scale;
        scale = z;
        paint();
      }
      function resetPointers() {
        pointers.clear();
        lastTap = start = null;
        stage.classList.remove('dragging');
      }
      function render(i) {
        index = (i+zoomImgs.length)%zoomImgs.length;
        const img = zoomImgs[index];
        resetPointers();
        scale = 1; x = y = w = h = 0;
        image.hidden = true;
        status.textContent = '正在加载图片…';
        status.hidden = false;
        part('count').textContent = (index+1)+' / '+zoomImgs.length;
        prev.hidden = next.hidden = zoomImgs.length===1;
        image.alt = img.alt || '';
        caption.textContent = !image.alt || /^插?图(片)?\s*\d*$/.test(image.alt)
          ? '双击放大，拖动查看' : image.alt;
        image.src = img.currentSrc || img.src;
        paint();
        resize();
      }
      image.onload = resize;
      image.onerror = () => {status.textContent = '图片未能加载，请关闭后重试。'};
      if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
      else window.addEventListener('resize',resize);
      lb.addEventListener('close',()=>{
        // Close can fire after a second image has already opened.
        if (lb.open) return;
        resetPointers();
        const target = zoomImgs[index];
        if (target===opener || document.activeElement?.closest?.('input,textarea,select,[contenteditable],dialog[open]')) return;
        target.focus({preventScroll:true});
        target.scrollIntoView({
          block:target.getBoundingClientRect().height>window.innerHeight*.9?'start':'center',
          inline:'nearest',behavior:'instant'
        });
      });
      part('close').onclick = () => lb.close();
      prev.onclick = () => render(index-1);
      next.onclick = () => render(index+1);
      minus.onclick = () => zoom(scale/1.6);
      plus.onclick = () => zoom(scale*1.6);
      fit.onclick = () => zoom(1);
      lb.addEventListener('keydown',e => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
        const dir = {ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
        if (e.key==='+' || e.key==='=') zoom(scale*1.6);
        else if (e.key==='-') zoom(scale/1.6);
        else if (e.key==='0') zoom(1);
        else if (dir && scale>1 && !e.shiftKey) {
          x+=dir[0]*72; y+=dir[1]*72; paint();
        } else if (dir?.[0] && zoomImgs.length>1) render(index-dir[0]);
        else return;
        e.preventDefault();
      });
      const local = e => {
        const r = stage.getBoundingClientRect();
        return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2];
      };
      const gap = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
      const mid = (a,b) => [(a[0]+b[0])/2,(a[1]+b[1])/2];
      stage.addEventListener('wheel',e => {
        if (e.ctrlKey || e.metaKey || scale===1) return;
        e.preventDefault();
        const unit = e.deltaMode===1 ? 16 : e.deltaMode===2 ? stage.clientHeight : 1;
        x-=e.deltaX*unit; y-=e.deltaY*unit; paint();
      },{passive:false});
      stage.addEventListener('pointerdown',e => {
        if (e.button!==0) return;
        const p = local(e);
        if (!pointers.size) {
          start = p;
          moved = multi = false;
        } else {
          multi = true;
          lastTap = null;
        }
        pointers.set(e.pointerId,p);
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('dragging');
      });
      stage.addEventListener('pointermove',e => {
        const old = pointers.get(e.pointerId);
        if (!old) return;
        const p = local(e);
        pointers.set(e.pointerId,p);
        if (gap(start,p)>6) moved=true;
        if (pointers.size===2) {
          const other = [...pointers.values()].find(v=>v!==p);
          zoom(scale*gap(p,other)/Math.max(1,gap(old,other)),mid(old,other),mid(p,other));
        } else if (pointers.size===1 && scale>1) {
          x+=p[0]-old[0]; y+=p[1]-old[1]; paint();
        }
      });
      function end(e) {
        if (!pointers.delete(e.pointerId)) return;
        if (e.type!=='pointerup') multi=true;
        if (pointers.size) return;
        stage.classList.remove('dragging');
        if (multi || !start) return;
        const p=local(e),dx=p[0]-start[0],dy=p[1]-start[1];
        if (moved || gap(p,start)>6) {
          lastTap=null;
          if (scale===1 && zoomImgs.length>1 && Math.abs(dx)>48 && Math.abs(dx)>1.5*Math.abs(dy))
            render(index+(dx<0?1:-1));
        } else if (Math.abs(p[0]-x)>w*scale/2 || Math.abs(p[1]-y)>h*scale/2) {
          lb.close();
        } else if (lastTap && e.timeStamp-lastTap.time<350 && gap(p,lastTap.p)<25) {
          zoom(scale>1 ? 1 : Math.max(2,stage.clientWidth/w),p);
          lastTap=null;
        } else lastTap={p,time:e.timeStamp};
      }
      for (const event of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(event,end);
      return i => { opener=zoomImgs[i]; lb.showModal(); render(i); };
    }
    zoomImgs.forEach((img,i) => {
      img.dataset.zoomable='';
      img.tabIndex=0;
      img.setAttribute('role','button');
      img.setAttribute('aria-haspopup','dialog');
      img.setAttribute('aria-label','放大查看第 '+(i+1)+' 张图片'+(img.alt?'，'+img.alt:''));
      if (!img.title) img.title='点击放大查看';
      const openImage = () => { viewer ||= createViewer(); viewer(i); };
      img.addEventListener('click',openImage);
      img.addEventListener('keydown',e => {
        if (e.key==='Enter' || e.key===' ') { e.preventDefault();openImage(); }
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

  /* @article-end */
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

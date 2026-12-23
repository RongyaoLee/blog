(() => {
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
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
  const entries = window.journalData || [];
  const clean = s => s.normalize('NFKC').replace(/\s/g,'').toLowerCase();
  function results() {
    const term=clean(input.value);
    const matches=entries.filter(p => !term || clean(p.title+p.cat+p.date+p.text).includes(term));
    $('.hint').textContent=term ? (matches.length ? '找到 '+matches.length+' 条结果' : '没有找到相关文章，试试别的词。') : '文章与旧站存档';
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
  const quick=$('#quick'), matches=$('.matches');
  quick.oninput=()=>{
    const term=clean(quick.value);
    matches.hidden=!term;
    if(!term){matches.replaceChildren();return;}
    const found=entries.filter(p=>clean(p.title+p.cat+p.date+p.text).includes(term));
    matches.replaceChildren(...found.map(p=>{
      const a=document.createElement('a');a.href=document.body.dataset.root+p.url;
      a.textContent=p.title;return a;
    }));
    if(!found.length) matches.textContent='没有找到相关文章';
  };
  quick.onfocus=quick.oninput;
  quick.onkeydown=e=>{
    if(e.isComposing||matches.hidden)return;
    if(e.key==='Escape')matches.hidden=true;
    if(e.key==='Enter')matches.querySelector('a')?.click();
    if(e.key==='ArrowDown'){e.preventDefault();matches.querySelector('a')?.focus()}
  };
  $('.quick').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget))matches.hidden=true});
  const open=()=>{
    input.value='';
    results();
    dialog.showModal();
    input.focus();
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
    if(dialog.open||e.isComposing||e.target.closest('textarea,input,[contenteditable]')) return;
    if((e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)||((e.ctrlKey||e.metaKey)&&e.key==='k')){
      e.preventDefault();open();
    }
  });
})();

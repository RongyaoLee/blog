// The catalogue and each save key are generated from the same public permalinks.
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const shelf = $('#shelf'), notice = $('#save-notice');
  const saves = [...document.querySelectorAll('[data-save]')];
  const prefix = 'sj:save:';
  let hide;
  function tell(message, link=false) {
    clearTimeout(hide);
    const text=notice.querySelector('span'), target=notice.querySelector('a');
    target.hidden=!link;
    text.textContent=message;
    notice.hidden=false;
    hide=setTimeout(()=>{if(!notice.matches(':focus-within,:hover'))notice.hidden=true},3500);
  }
  notice.addEventListener('focusout',()=>{notice.hidden=true});
  notice.addEventListener('pointerleave',()=>{if(!notice.matches(':focus-within'))notice.hidden=true});
  function isSaved(path){
    try{return localStorage.getItem(prefix+path)==='1'}catch{return false}
  }
  function paint(button){
    const yes=isSaved(button.dataset.save);
    button.setAttribute('aria-pressed',String(yes));
    button.title=yes?'取消收藏':'收藏到此浏览器';
    const label=button.querySelector('span');
    if(label)label.textContent=yes?'已收藏':'收藏';
    button.hidden=false;
  }
  const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·｜|/.-]+/g,'');
  const input=$('#archive-query'), kind=$('#archive-kind'), only=$('#only-saved');
  const years=[...document.querySelectorAll('[data-year]')].map(group=>({
    group, count:group.querySelector('small'),
    rows:[...group.querySelectorAll('[data-category]')].map(row=>({
      row, button:row.querySelector('[data-save]'),
      key:fold([row.querySelector('time').dateTime,row.querySelector('h3').textContent,row.dataset.category,row.dataset.topics].join(' '))
    }))
  }));
  const savedOnly=()=>only?.getAttribute('aria-pressed')==='true';
  function filter(){
    if(!shelf)return;
    const words=input.value.trim().split(/\s+/).map(fold).filter(Boolean);
    let total=0, saved=0;
    for(const {group,count,rows} of years){
      let matches=0;
      for(const {row,key,button} of rows){
        const yes=button.getAttribute('aria-pressed')==='true';
        if(yes)saved++;
        row.hidden=(savedOnly()&&!yes)||(kind.value&&kind.value!==row.dataset.category)||!words.every(w=>key.includes(w));
        if(!row.hidden)matches++;
      }
      group.hidden=matches===0;
      count.textContent=matches+' 篇';
      total+=matches;
    }
    $('#matches').textContent=total+' 篇';
    only.querySelector('span').textContent='收藏'+(saved?' '+saved:'');
    $('#archive-empty').hidden=total>0;
    $('#empty-reason').textContent=savedOnly()&&!saved?'还没有收藏。点击文章旁的书签，即可保存在这个浏览器中。':'没有匹配的内容，试试别的关键词。';
    $('#archive-footnote').hidden=!savedOnly();
    $('#old-entrance').hidden=!!(savedOnly()||words.length||kind.value&&kind.value!=='旧博客');
  }
  function refresh(){
    saves.forEach(paint);
    filter();
  }
  for(const btn of saves){
    btn.onclick=()=>{
      const path=btn.dataset.save, was=isSaved(path);
      try{
        if(was)localStorage.removeItem(prefix+path);
        else localStorage.setItem(prefix+path,'1');
      }catch{
        tell('此浏览器无法保存收藏，可改用浏览器书签。');
        return;
      }
      if(isSaved(path)===was){tell('未能更新收藏，请检查浏览器设置。');return}
      const visible=savedOnly()?[...saves].filter(b=>!b.closest('[hidden]')):[];
      const at=visible.indexOf(btn);
      paint(btn);
      filter();
      if(was&&at>=0)(visible[at+1]||visible[at-1]||only).focus({preventScroll:true});
      tell(was?'已取消收藏':'已收藏到此浏览器',!was&&!shelf);
    };
  }
  if(shelf){
    function restore(){
      const params=new URL(location.href).searchParams;
      only.setAttribute('aria-pressed',String(params.get('saved')==='1'));
      kind.value=params.get('kind')||'';
      if(kind.selectedIndex<0)kind.selectedIndex=0;
    }
    function apply(){
      const url=new URL(location.href);
      if(savedOnly())url.searchParams.set('saved','1');else url.searchParams.delete('saved');
      if(kind.value)url.searchParams.set('kind',kind.value);else url.searchParams.delete('kind');
      if(/^#y\d{4}$/.test(url.hash))url.hash='';
      try{history.replaceState(history.state,'',url)}catch{}
      filter();
    }
    restore();
    input.oninput=filter;
    kind.onchange=apply;
    only.onclick=()=>{only.setAttribute('aria-pressed',String(!savedOnly()));apply()};
    $('#reset-archive').onclick=()=>{
      input.value=kind.value='';
      only.setAttribute('aria-pressed','false');
      apply();
      input.focus();
    };
    $('#archive-tools').hidden=only.hidden=false;
    window.addEventListener('popstate',()=>{restore();filter()});
  }
  const copy=$('#copy-url');
  if(copy){
    copy.hidden=false;
    copy.onclick=async()=>{
      const link=$('link[rel="canonical"]').href;
      try{
        await navigator.clipboard.writeText(link);
        tell('已复制本页链接');
      }catch{
        const fallback=$('#manual-url');
        fallback.hidden=false;
        fallback.value=link;
        fallback.focus();
        fallback.select();
        tell('请手动复制选中的链接');
        fallback.onblur=()=>{fallback.hidden=true};
      }
    };
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))refresh()});
  refresh();
})();

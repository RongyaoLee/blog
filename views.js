// Count a visible page once. The tab keeps only the most recent time per page.
(()=>{
  'use strict';
  const key=document.currentScript?.dataset.view;
  if(!key || location.origin!=='https://shuijing.win' ||
     /bot\b|crawler|spider|slurp|headlesschrome|lighthouse|preview/i.test(navigator.userAgent))return;

  function method(){
    try{
      const name='sj:view:'+key,now=Date.now(),last=sessionStorage.getItem(name);
      if(last!==null && now>=Number(last) && now-Number(last)<30000)return 'GET';
      // Even if the reply gets lost, refreshing must not immediately repeat the write.
      sessionStorage.setItem(name,String(now));
    }catch{} // Storage may be disabled.
    return 'POST';
  }

  async function visit(){
    if(document.prerendering || document.visibilityState!=='visible')return;
    document.removeEventListener('visibilitychange',visit);
    document.removeEventListener('prerenderingchange',visit);
    let timer;
    try{
      const controller=new AbortController();
      timer=setTimeout(()=>controller.abort(),8000);
      const res=await fetch('/api/comments?views='+encodeURIComponent(key),{
        method:method(),mode:'same-origin',credentials:'omit',cache:'no-store',
        redirect:'error',referrerPolicy:'strict-origin',signal:controller.signal
      });
      if(!res.ok)return;
      const counts=await res.json(),names=['total','today','page'];
      if(!names.every(k=>Number.isSafeInteger(counts?.[k]) && counts[k]>=0))return;
      for(const name of names){
        for(const node of document.querySelectorAll('[data-count="'+name+'"]')){
          node.textContent=counts[name].toLocaleString('zh-CN');
        }
      }
      for(const node of document.querySelectorAll('[data-views]'))node.hidden=false;
      if(key==='weiwo/'&&counts.readings){
        for(const node of document.querySelectorAll('[data-reading]')){
          const slug=node.dataset.reading;
          if(!Object.hasOwn(counts.readings,slug))continue;
          const n=counts.readings[slug];
          if(!Number.isSafeInteger(n)||n<0)continue;
          node.textContent=n.toLocaleString('zh-CN')+' 次阅读';
          node.hidden=false;
        }
      }
    }catch{} // Keep the counters hidden without blocking the article or retrying a write.
    finally{clearTimeout(timer)}
  }
  function start(){
    document.addEventListener('visibilitychange',visit);
    document.addEventListener('prerenderingchange',visit);
    visit();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();

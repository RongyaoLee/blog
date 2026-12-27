// Leave the pixel previews and article media first in line on slow connections.
(() => {
  const source=document.currentScript.dataset.bundle;
  const section=document.querySelector('#comments');
  const status=section.querySelector('.sj-loading');
  const retry=section.querySelector('.sj-load-retry');
  const linked=()=>/^#comment(?:s$|-[1-9]\d{0,15}$)/.test(location.hash);
  let observer, busy=false;
  function cancelJump(){if(location.hash.startsWith('#comment-'))section.dataset.skipJump=location.hash}
  function fragment(){
    delete section.dataset.skipJump;
    if(!linked())return;
    if(location.hash!=='#comments')section.scrollIntoView({block:'start'});
    load();
  }
  function done(){
    window.removeEventListener('hashchange',fragment);
    window.removeEventListener('wheel',cancelJump);
    window.removeEventListener('touchmove',cancelJump);
  }
  function load(){
    if(busy)return;
    busy=true;
    observer?.disconnect();
    retry.hidden=true;
    status.hidden=false;
    status.textContent='正在加载评论…';
    const timer=setTimeout(()=>{status.textContent='评论加载较慢，可继续等待或刷新页面重试。'},10000);
    const script=document.createElement('script');
    script.src=source;
    script.onerror=()=>{
      clearTimeout(timer);
      script.remove();
      status.textContent='评论组件未能加载。';
      retry.hidden=false;
      busy=false;
      window.addEventListener('online',load,{once:true});
    };
    script.onload=()=>{
      done();
      clearTimeout(timer);
      window.removeEventListener('online',load);
      status.hidden=true;
      if(section.querySelector('form').hidden){
        status.hidden=false;
        status.textContent='评论组件未能启动，请刷新页面重试。';
      }
    };
    document.head.append(script);
  }
  retry.onclick=load;
  window.addEventListener('wheel',cancelJump,{passive:true});
  window.addEventListener('touchmove',cancelJump,{passive:true});
  window.addEventListener('hashchange',fragment);
  if(linked())fragment();
  else if(!('IntersectionObserver' in window))load();
  else{
    observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting))load();
    },{rootMargin:'950px 0px'});
    observer.observe(section);
  }
})();

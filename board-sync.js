// Sparse overrides for the shared picture. The original artwork stays local.
(() => {
  'use strict';
  const routes=['/api/comments?board=1','https://shuijing-comments-edge.pages.dev/comments?board=1'];
  const size=1024*768, batchSize=128, draftKey='sj:pixel-board:v1';
  const maxAge=23*60*60*1000; // Server-side request IDs live for 24 hours.
  const valid=([i,c])=>Number.isInteger(i)&&i>=0&&i<size&&
    (c===null||Number.isInteger(c)&&c>=0&&c<=0xffffff);
  const pairs=rows=>Array.isArray(rows)&&rows.length<=size&&
    rows.every(row=>Array.isArray(row)&&row.length===2&&valid(row));
  const requestId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),
    byte=>byte.toString(16).padStart(2,'0')).join('');
  const visible=()=>!document.hidden&&navigator.onLine!==false;

  window.connectPixelBoard=function({change,status}){
    const remote=new Map(), queued=new Map(), sending=new Map();
    let flight=null, route=0, cursor=0, ready=false, nextRead=0, writeAfter=0;
    let busy=false, stopped=false, paused=false, failures=0, hold=0, state='';
    let timer, draftTimer, request;

    function get(i){
      if(queued.has(i))return queued.get(i);
      if(sending.has(i))return sending.get(i);
      return remote.get(i)??null;
    }
    const dirty=()=>Boolean(flight||queued.size);
    function report(newState){
      if(stopped)return;
      state=newState;
      let count=queued.size;
      for(const i of sending.keys())if(!queued.has(i))count++;
      status(state,count);
    }
    function save(){
      clearTimeout(draftTimer);
      draftTimer=undefined;
      // Per-tab storage survives reload without having two tabs drain one queue.
      try{
        if(!dirty())sessionStorage.removeItem(draftKey);
        else sessionStorage.setItem(draftKey,JSON.stringify({at:Date.now(),flight,queued:[...queued]}));
      }catch{} // Drawing still works with storage disabled.
    }
    function restore(){
      let draft;
      try{draft=JSON.parse(sessionStorage.getItem(draftKey))}catch{return}
      const recent=n=>Number.isSafeInteger(n)&&n<=Date.now()&&Date.now()-n<maxAge;
      if(!draft||!recent(draft.at)||!pairs(draft.queued))return;
      const f=draft.flight;
      if(f&&recent(f.at)&&typeof f.id==='string'&&/^[a-f0-9]{32}$/.test(f.id)&&
        pairs(f.pixels)&&f.pixels.length&&f.pixels.length<=batchSize){
        flight={at:f.at,id:f.id,pixels:f.pixels};
        for(const [i,c] of f.pixels)sending.set(i,c);
      }
      for(const [i,c] of draft.queued)if(!queued.has(i))queued.set(i,c);
      for(const i of sending.keys())if(!queued.has(i))change(i,get(i));
      for(const [i,c] of queued)change(i,c);
    }
    function plan(delay=0){
      if(stopped||busy||paused||!visible())return;
      clearTimeout(timer);
      timer=setTimeout(run,Math.max(0,delay,hold-Date.now()));
    }
    function paint(i,c){
      if(stopped||!valid([i,c])||(ready||queued.has(i)||sending.has(i))&&get(i)===c)return false;
      const first=!dirty();
      queued.set(i,c);
      change(i,c);
      if(!draftTimer)draftTimer=setTimeout(save,70);
      report(navigator.onLine===false?'offline':paused||failures?state:'saving');
      // Do not restart this debounce for every point of a long stroke.
      if(first)plan(400);
      return true;
    }
    async function send(index,since,batch){
      const controller=request=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),batch?15000:index?11000:6500);
      const opts={method:batch?'POST':'GET',redirect:'error',credentials:'omit',
        cache:'no-store',mode:index?'cors':'same-origin',referrerPolicy:'strict-origin',
        signal:controller.signal};
      if(batch)Object.assign(opts,{headers:{'Content-Type':'application/json'},
        body:JSON.stringify({pixels:batch.pixels,id:batch.id}),keepalive:true});
      try{
        const response=await fetch(routes[index]+(since?'&since='+since:''),opts);
        if(!response.ok){
          const error=new Error('board request failed');
          error.status=response.status;
          if(error.status===429)error.after=Number(response.headers?.get('Retry-After'))||60;
          throw error;
        }
        return await response.json();
      }finally{clearTimeout(timeout);request=null}
    }
    async function readPage(){
      // Only a read may select a different endpoint. Both use the same D1 board.
      for(const index of [route,1-route]){
        try{
          const page=await send(index,cursor);
          if(!pairs(page?.pixels)||!Number.isSafeInteger(page.cursor)||page.cursor<cursor||
            typeof page.more!=='boolean'||page.more&&page.cursor===cursor)throw new Error('invalid page');
          route=index;
          return page;
        }catch(e){
          if(stopped||e.status===429||index!==route)throw e;
        }
      }
    }
    function setRemote(i,c){
      if(c===null)remote.delete(i);else remote.set(i,c);
    }
    async function pull(){
      while(!stopped){
        const page=await readPage();
        if(stopped)return;
        for(const [i,c] of page.pixels){
          const prior=get(i);
          setRemote(i,c);
          if(get(i)!==prior)change(i,c);
        }
        cursor=page.cursor;
        if(!page.more){
          ready=true;
          nextRead=Date.now()+20000;
          return;
        }
        if(!visible())return;
      }
    }
    async function push(){
      if(!flight){
        for(const [i,c] of queued){
          sending.set(i,c);queued.delete(i);
          if(sending.size===batchSize)break;
        }
        flight={id:requestId(),at:Date.now(),pixels:[...sending]};
        save(); // Always retain exactly the same body and id through an interrupted POST.
      }
      if(Date.now()-flight.at>=maxAge){
        for(const i of sending.keys())if(!queued.has(i))change(i,remote.get(i)??null);
        sending.clear();flight=null;save();
        throw Object.assign(new Error('expired batch'),{status:409});
      }
      writeAfter=Date.now()+1550;
      const reply=await send(route,0,flight);
      if(stopped)return;
      if(reply?.ok!==true)throw new Error('unconfirmed write');
      // A replay can be acknowledged after somebody else repainted the cell.
      // The authoritative GET, not our old POST, wins in that case.
      if(reply.duplicate===true)await pull();
      if(stopped)return;
      for(const [i,c] of sending){
        if(!reply.duplicate)setRemote(i,c);
        else if(!queued.has(i)&&remote.get(i)!==c)change(i,remote.get(i)??null);
      }
      sending.clear();flight=null;save();
    }
    async function run(leaving=false){
      clearTimeout(timer);
      if(stopped||busy||paused||navigator.onLine===false||(!visible()&&!leaving))return;
      if(hold>Date.now()){plan();return}
      busy=true;
      try{
        if(!ready||nextRead<=Date.now()){
          if(leaving)return;
          await pull();
        }
        if(stopped||!ready||!visible()&&!leaving)return;
        if(dirty()&&Date.now()>=writeAfter){
          await push();
          failures=0;
        }else if(!dirty())failures=0;
        // A successful GET alone mustn't reset the retry budget of a POST
        // that is still waiting for its write interval.
        hold=0;
        report(dirty()?'saving':'synced');
      }catch(e){
        if(stopped)return;
        // Reconcile after any network interruption before continuing with
        // the original, immutable batch. Never fall back directly on a POST.
        nextRead=0;
        const limited=e.status===429;
        const permanent=e.status>=400&&e.status<500&&!limited&&e.status!==408;
        failures++;
        paused=permanent||failures>4;
        hold=Date.now()+(limited?Math.min(600,Math.max(1,e.after||60))*1000:
          [1500,4000,10000,25000][failures-1]||0);
        report(paused?'error':limited?'limited':'offline');
      }finally{
        busy=false;
        if(!stopped)plan((hold|| (dirty()?writeAfter:nextRead))-Date.now());
      }
    }
    function retry(){
      if(stopped)return;
      if(state!=='limited')hold=0;
      paused=false;failures=0;nextRead=0;
      report(navigator.onLine===false?'offline':hold>Date.now()?'limited':dirty()?'saving':'loading');
      return run();
    }
    function flush(){
      save();
      if(dirty())return run();
    }
    function leave(){
      clearTimeout(timer);
      save();
      if(dirty()&&ready)run(true);
    }
    function visibility(){
      if(document.hidden)leave();
      else retry();
    }
    function offline(){
      clearTimeout(timer);
      nextRead=0;save();report('offline');
    }
    const events=[[window,'online',retry],[window,'offline',offline],[window,'pagehide',leave],
      [document,'visibilitychange',visibility]];
    for(const [target,name,fn] of events)target.addEventListener(name,fn);
    function stop(){
      if(stopped)return;
      stopped=true;request?.abort();
      clearTimeout(timer);save();
      for(const [target,name,fn] of events)target.removeEventListener(name,fn);
    }
    Promise.resolve().then(()=>{
      if(stopped)return;
      restore();retry();
    });
    return {paint,get,flush,retry,stop};
  };
})();

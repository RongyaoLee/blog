(()=>{
  'use strict';
  const {api,secondary}=document.body.dataset;
  const routes=[];
  for(const base of [api,secondary]){
    if(!base)continue;
    try{
      const url=base==='/api/comments'?new URL(base,location.origin):new URL('/comments',base);
      if(url.protocol!=='https:' && url.origin!==location.origin)continue;
      url.searchParams.set('topic','christmas/2026');
      if(!routes.includes(url.href))routes.push(url.href);
    }catch{ /* A missing or invalid route must never receive a write. */ }
  }

  const friendly=new Set([
    '请检查祝福内容。','昵称限 12 个字符。','祝福限 1 到 80 个字符。','请填写可见文字。',
    '祝福和昵称中请勿添加链接。','请求来源无效。','请求格式无效。','请求正文不能超过 8192 字节。',
    '留言太快了，请稍后再试。','请检查留言内容。','请换一个昵称。','这条留言刚刚已经发表。',
    '评论服务暂时不可用，请稍后重试。'
  ]);
  const unavailable='暂时无法读取祝福，请稍后重试。';
  const uncertain='未收到发布确认，请先刷新祝福墙，确认后再试。';
  class WishError extends Error {}
  function valid(item){
    return Number.isSafeInteger(item?.id) && typeof item.message==='string' &&
      typeof item.nickname==='string' && Number.isSafeInteger(item.created) &&
      Number.isInteger(item.avatar) && item.avatar>=0 && item.avatar<=5;
  }

  async function request(url,body){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),body?22000:routes.length>1&&url===routes[0]?6500:14000);
    try{
      const options={method:'GET',credentials:'omit',cache:'no-store',redirect:'error',
        mode:new URL(url).origin===location.origin?'same-origin':'cors',
        referrerPolicy:'strict-origin',signal:controller.signal};
      if(body)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const response=await fetch(url,options);
      const data=await response.json();
      if(!response.ok){
        if(friendly.has(data?.error))throw new WishError(data.error);
        if(response.status>=400 && response.status<500 && response.status!==408)
          throw new WishError(body?'祝福未能发布，请检查内容后再试。':unavailable);
      }else if(body){
        if(response.status===201 && valid(data?.item))return data.item;
      }else if(Array.isArray(data?.items) && data.more===false && data.items.every(valid)){
        return data.items;
      }
      throw new WishError(body?uncertain:unavailable);
    }catch(error){
      if(error instanceof WishError)throw error;
      if(body)throw new WishError(controller.signal.aborted || error?.name==='AbortError'
        ?'发布超时，暂时无法确认是否成功，请先刷新祝福墙再试。':uncertain);
      throw new WishError(controller.signal.aborted?'读取祝福超时，请稍后重试。':unavailable);
    }finally{clearTimeout(timeout)}
  }

  let preferred,reading;
  async function probe(){
    const candidates=preferred?[preferred,...routes.filter(url=>url!==preferred)]:routes;
    preferred=undefined;
    let failure;
    for(const url of candidates){
      try{
        const items=await request(url);
        preferred=url;
        return items;
      }catch(error){failure=error}
    }
    throw failure||new WishError(unavailable);
  }
  async function list(){
    if(!reading)reading=probe().finally(()=>{reading=undefined});
    return reading;
  }
  async function add({message,nickname,avatar,website}){
    // Only GET may fail over. An interrupted POST may already have committed.
    if(reading || !preferred)await list();
    const url=preferred;
    if(!url)throw new WishError(unavailable);
    try{return await request(url,{message,nickname,avatar,website})}
    catch(error){
      if(preferred===url)preferred=undefined;
      throw error;
    }
  }
  window.wishStore={list,add};
})();

(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const time=byId('check-time'), prompt=byId('agent-prompt');
  const initial=prompt.value;
  const copy=byId('copy-prompt'), info=byId('copy-result');
  const updatePrompt=()=>{
    prompt.value=initial.replace('09:00',time.value||'09:00');
    info.textContent='';
  };
  time.addEventListener('input',updatePrompt);
  updatePrompt();
  async function copyText(field,status,success){
    try{
      await navigator.clipboard.writeText(field.value);
      status.textContent=success;
    }catch{
      if(field===prompt)byId('prompt-preview').open=true;
      field.focus();field.select();field.setSelectionRange(0,field.value.length);
      status.textContent='已选中文字，请手动复制。';
    }
  }
  copy.onclick=()=>{
    if(!time.reportValidity())return;
    copyText(prompt,info,'已复制，粘贴到 AI 对话里发送即可。');
  };
  byId('copy-feed').onclick=()=>copyText(byId('feed-url'),byId('feed-result'),'已复制 RSS 地址。');
})();

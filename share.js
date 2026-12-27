(()=>{
 const box=document.createElement('dialog');
 box.id='sendLink';
 box.setAttribute('aria-labelledby','sendTitle');
 box.innerHTML='<div><button class="dismiss">关闭</button><h2 id="sendTitle">分享</h2><p></p><input readonly aria-label="分享链接"><div class="sendBtns"><button id="copyLink">复制链接</button><button id="osShare">系统分享</button></div><small role="status"></small></div>';
 document.body.append(box);
 const get=s=>box.querySelector(s),field=get('input'),tip=get('small');
 const manual=()=>{field.focus();field.select();field.setSelectionRange(0,field.value.length);tip.textContent='请长按选中的网址或使用复制快捷键。'};
 field.onclick=manual;
 get('.dismiss').onclick=()=>box.close();
 get('#copyLink').onclick=async()=>{
  try{await navigator.clipboard.writeText(field.value);tip.textContent='链接已复制，可以粘贴给亲友了。'}catch{manual()}
 };
 get('#osShare').hidden=!navigator.share;
 get('#osShare').onclick=async()=>{
   try{await navigator.share({url:field.value,title:get('p').textContent});box.close()}
   catch(e){if(e.name!=='AbortError')manual()}
 };
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-share]');if(!b)return;
   const x=window.genealogyShare?.()||{};
   const u=new URL(x.href||location.pathname,location.origin);
   get('h2').textContent=x.action||b.textContent;
   get('p').textContent=x.title||document.title;
   field.value=u.href;
   tip.textContent='复制后粘贴到微信或其他聊天中。';
   box.showModal();
 });
})();

(function(){
  const wx=document.querySelector('#lb-dialog');
  if(!wx||typeof wx.showModal!=='function')return;
  let origin,readingY;
  function open(el){
    origin=el||origin;
    readingY=window.scrollY;
    if(!wx.open)wx.showModal();
    document.documentElement.classList.add('lb-reading');
    wx.scrollTop=0;
    showContact();
    document.querySelector('#lb-info').textContent='';
  }
  function close(){
    if(wx.open)wx.close();
    document.documentElement.classList.remove('lb-reading');
    if(origin&&origin.isConnected)origin.focus({preventScroll:true});
    // 等浏览器完成历史条目的锚点定位，再恢复打开面板时的阅读位置。
    const top=readingY;
    requestAnimationFrame(()=>{
      if(!wx.open&&Number.isFinite(top))window.scrollTo({left:0,top,behavior:'instant'});
    });
  }
  function dismiss(){
    if(history.state?.lbTrial)history.back();else close();
  }
  document.querySelectorAll('a[data-trial]').forEach(el=>el.addEventListener('click',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button)return;
    try{history.pushState({lbTrial:true},'',location.href)}catch{return}
    e.preventDefault();open(el);
  }));
  window.addEventListener('popstate',()=>{if(history.state?.lbTrial)open();else if(wx.open)close()});
  wx.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  wx.addEventListener('click',e=>{if(e.target===wx){
    const r=wx.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
  }});
  document.querySelector('#lb-close').addEventListener('click',dismiss);
  const field=document.getElementById('wx-id'),copy=document.getElementById('wx-copy');
  if(!wx||!field||!copy)return;
  const qr=document.getElementById('wx-qr'),info=document.getElementById('wx-instructions');
  const status=document.getElementById('wx-status');
  const isWX=/MicroMessenger/i.test(navigator.userAgent);
  const shortHelp='也可以长按微信号，手动复制。';
  function showContact(){
    info.textContent=isWX?'长按图片，识别二维码。':matchMedia('(max-width:900px)').matches?'复制微信号，打开微信搜索添加。':'用微信扫一扫，或复制微信号添加。';
    status.textContent=shortHelp;
    copy.textContent='复制微信号';
    if(!qr.hasAttribute('src'))qr.src=qr.dataset.src;
    if(qr.parentElement.hidden)info.textContent='请用下方微信号搜索添加。';
  }
  qr.addEventListener('error',()=>{qr.parentElement.hidden=true;info.textContent='二维码暂时无法显示，请用微信号搜索添加。'});
  if(history.state?.lbTrial)open();
  field.addEventListener('click',()=>field.select());
  copy.addEventListener('click',async()=>{
    let ok=false;
    try{
      if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
        await navigator.clipboard.writeText(field.value);ok=true;
      }
    }catch{}
    if(!ok){
      field.focus({preventScroll:true});field.select();field.setSelectionRange(0,field.value.length);
      try{ok=document.execCommand('copy')===true}catch{}
    }
    if(ok){
      copy.textContent='已复制';
      status.textContent='微信号已复制，请在微信的“添加朋友”中粘贴搜索。';
    }else{
      copy.textContent='再试一次';
      status.textContent='没有自动复制。请长按上方微信号，选择“复制”。';
    }
    status.scrollIntoView({block:'nearest'});
  });
})();

(function(){
 const sample=document.querySelector('#lb-text'),btn=document.querySelector('#lb-copy'),msg=document.querySelector('#lb-info');
 if(!sample||!btn)return;
 btn.addEventListener('click',async()=>{
   let ok=false;
   try{await navigator.clipboard.writeText(sample.textContent);ok=true}catch{}
   if(!ok){
    const range=document.createRange();
    range.selectNodeContents(sample);
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    try{ok=document.execCommand('copy')===true}catch{}
    if(ok)sel.removeAllRanges();
   }
   msg.textContent=ok?'已复制，请在微信里粘贴发送。':'请长按上面的文字，手动复制。';
   msg.scrollIntoView({block:'nearest'});
 });
})();

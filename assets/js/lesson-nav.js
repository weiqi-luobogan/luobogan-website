(()=>{
  const chapters=Array.from(document.querySelectorAll('main h2.section-title'));
  const dialog=document.getElementById('chapters');
  const bar=document.querySelector('.readbar');
  if(!chapters.length||!dialog){if(bar)bar.hidden=true;return}
  const resume=bar.querySelector('.resume');
  const title=bar.querySelector('#chapter-name');
  const count=bar.querySelector('#chapter-no');
  const key='lesson-section:v1:'+location.pathname;
  let current=-2,prev=-1,scheduled=false;
  try{prev=Number(sessionStorage.getItem(key)??-1)}catch{}
  const labels=chapters.map(h=>h.textContent.trim());
  function jump(i){
    if(dialog.open)dialog.close();
    const el=chapters[i];
    el.tabIndex=-1;
    el.focus({preventScroll:true});
    window.scrollTo({top:el.getBoundingClientRect().top+scrollY-document.querySelector('.site-header').offsetHeight-18,behavior:'instant'});
    resume.hidden=true;
    requestAnimationFrame(sync);
  }
  const items=chapters.map((el,i)=>{
    const btn=document.createElement('button'),li=document.createElement('li');
    const seq=document.createElement('span');
    seq.textContent=String(i+1).padStart(2,'0');
    btn.type='button';
    btn.append(seq,labels[i]);
    btn.addEventListener('click',()=>jump(i));
    li.append(btn);dialog.querySelector('ol').append(li);return btn;
  });
  function sync(){
    scheduled=false;
    const edge=document.querySelector('.site-header').offsetHeight+45;
    let i=-1;chapters.forEach((el,n)=>{if(el.getBoundingClientRect().top<=edge)i=n});
    if(i===current)return;
    current=i;
    title.textContent=i<0?'课程概览':labels[i];
    count.textContent=(i+1)+' / '+items.length;
    items.forEach((btn,n)=>{if(n===i)btn.setAttribute('aria-current','location');else btn.removeAttribute('aria-current')});
    if(i>=0){
      resume.hidden=true;
      try{sessionStorage.setItem(key,String(i))}catch{}
    }
  }
  if(Number.isInteger(prev)&&prev>=0&&prev<chapters.length&&!location.hash){
    resume.hidden=false;resume.onclick=()=>jump(prev);
    resume.title=labels[prev];
  }
  bar.querySelector('button').onclick=()=>{
    dialog.showModal();const b=items[Math.max(0,current)];
    b.focus({preventScroll:true});b.scrollIntoView({block:'center',behavior:'instant'});
  };
  dialog.querySelector('#close-chapters').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(sync)}},{passive:true});
  window.addEventListener('resize',sync);sync();
})();

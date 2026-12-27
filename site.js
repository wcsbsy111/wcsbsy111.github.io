(() => {
  const $ = s => document.querySelector(s);
  const root=document.documentElement, theme=$('#theme'), menu=$('#menu'), nav=$('nav'), figures=$('#figures');
  const system=matchMedia('(prefers-color-scheme:dark)');
  function syncTheme(){
    const dark=root.dataset.theme?root.dataset.theme==='dark':system.matches;
    theme.setAttribute('aria-pressed',String(dark));
    theme.setAttribute('aria-label','Dark mode');
    theme.title=dark?'Switch to light mode':'Switch to dark mode';
  }
  theme.onclick=()=>{
    root.dataset.theme=theme.getAttribute('aria-pressed')==='true'?'light':'dark';
    try{localStorage.setItem('yufeng.theme',root.dataset.theme)}catch(e){}
    syncTheme();
  };
  syncTheme();
  if(system.addEventListener)system.addEventListener('change',syncTheme);
  const closeMenu=()=>{menu.checked=false};
  document.addEventListener('click',e=>{if(e.target!==menu)closeMenu()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.checked){closeMenu();menu.focus()}});
  document.addEventListener('focusin',e=>{if(!e.target.closest('header'))closeMenu()});
  addEventListener('pageshow',closeMenu);
  addEventListener('hashchange',closeMenu);
  const cv=$('.cv-link');
  if(cv && cv.getAttribute('href').startsWith('data:')){
    try{
      const bytes=Uint8Array.from(atob(cv.getAttribute('href').split(',')[1]),c=>c.charCodeAt(0));
      cv.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    }catch(e){/* Native PDF link remains available. */}
  }
  const home=$('#home'), blog=$('#blog'), awards=$('#awards');
  const pages=[home,blog,awards].filter(Boolean), originalTitle=document.title;
  const secondaryLinks={blog:nav.querySelector('[data-view="blog"]'),awards:nav.querySelector('[data-view="awards"]')};
  const links=Array.from(nav.querySelectorAll('a[href^="#"]:not([data-view],.cv-link)')).filter(a=>document.getElementById(a.hash.slice(1)));
  let visible,current;
  function highlight(){
    let active;
    if(visible!==home)active=secondaryLinks[visible.id];
    else{
      for(const a of links){
        if(document.getElementById(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.29)active=a;
      }
      if(!active)active=links[0];
      if($('#places').getBoundingClientRect().top<innerHeight*.48)active=null;
    }
    if(current!==active){current?.removeAttribute('aria-current');active?.setAttribute('aria-current','true');current=active}
  }
  function route(first){
    const hash=location.hash.slice(1);
    const next=pages.length===1?pages[0]:(hash==='blog'||hash.startsWith('blog/'))?blog:hash==='awards'?awards:home;
    const swapped=visible!==next;
    visible=next;
    for(const page of pages)page.hidden=page!==visible;
    let target;
    if(visible===blog){
      const posts=Array.from(blog.querySelectorAll('.post'));
      const post=posts.find(el=>'blog/'+el.dataset.slug===hash);
      if(!post && hash.startsWith('blog/'))history.replaceState(null,'','#blog');
      posts.forEach(el=>el.hidden=el!==post);
      $('#blog-index').hidden=Boolean(post);
      target=post||$('#blog-index');
      document.title=(post?post.querySelector('h1').textContent:'Blog')+' — Yufeng Wang';
    }else if(visible===awards){
      target=awards;
      document.title='Awards & Activities — Yufeng Wang';
    }else{
      const requested=document.getElementById(hash);
      target=requested&&home.contains(requested)?requested:$('#about');
      document.title=originalTitle;
    }
    const start=visible===home?'#about':visible===awards?'#awards':'#blog';
    $('.skip').href=start;
    $('.skip').textContent=visible===home?'Skip to introduction':visible===blog?'Skip to writing':'Skip to awards and activities';
    $('.top').href=visible===blog&&target.dataset.slug?location.hash:start;
    if(visible!==home||swapped){
      if(visible===home&&target!==$('#about'))target.scrollIntoView({behavior:'instant',block:'start'});
      else window.scrollTo({top:0,behavior:'instant'});
      if(!first){target.tabIndex=-1;target.focus({preventScroll:true})}
    }
    highlight();
  }
  addEventListener('hashchange',()=>route(false));
  addEventListener('scroll',highlight,{passive:true});addEventListener('resize',highlight);
  $('.top').addEventListener('click',e=>{if(visible!==home){e.preventDefault();window.scrollTo({top:0});$('.brand').focus({preventScroll:true})}});
  $('.skip').addEventListener('click',e=>{
    if(visible===home)return;
    e.preventDefault();
    const content=visible===blog?blog.querySelector('.post:not([hidden]),#blog-index:not([hidden])'):awards;
    content.focus({preventScroll:true});window.scrollTo({top:0});
  });
  for(const [id,a] of Object.entries(secondaryLinks))a.addEventListener('click',e=>{
    if(visible.id===id && !(id==='blog' && $('#blog-index').hidden) && !e.metaKey&&!e.ctrlKey){
      e.preventDefault();window.scrollTo({top:0});
    }
  });
  route(true);
  root.classList.add('routed');
  if(figures)figures.addEventListener('click',()=>{
    const on=document.body.classList.toggle('show-figures');
    figures.setAttribute('aria-pressed',String(on));
    figures.querySelector('span').textContent=on?'Show line art':'Show paper figures';
  });
  if(!$('#places'))return;
  initMap();
})();

// Keep photos local, including when this page is opened from disk.
(() => {
  const viewer = document.getElementById('viewer');
  if(!viewer) return;
  for(const fig of document.querySelectorAll('.note-figure.samples')){
    const tabs=[...fig.querySelectorAll('.variant')], photos=fig.querySelectorAll('.enlarge');
    const choose=i=>{
      tabs.forEach((button,k)=>{
        button.setAttribute('aria-pressed', String(k===i));
        photos[k].hidden=k!==i;
      });
      fig.querySelector('.detail').textContent=tabs[i].dataset.detail;
    };
    tabs.forEach((tab,i)=>{
      tab.onclick=()=>choose(i);
      tab.onkeydown=e=>{
        const offset={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1}[e.key];
        if(!offset)return;
        e.preventDefault();
        const j=(i+offset+tabs.length)%tabs.length;
        choose(j);tabs[j].focus({preventScroll:true});
      };
    });
  }
  const frame=viewer.querySelector('.viewer-frame'), panel=frame.parentElement;
  const action=k=>viewer.querySelector('[data-action="'+k+'"]');
  const zoom=action('zoom');
  let photos=[], current=0;
  function magnify(on){
    frame.classList.toggle('zoomed',on);
    zoom.setAttribute('aria-pressed',String(on));
    zoom.setAttribute('aria-label',on?'Zoom out':'Zoom in');
    zoom.textContent=on?'−':'＋';
    panel.scrollLeft=(panel.scrollWidth-panel.clientWidth)/2;
    panel.scrollTop=(panel.scrollHeight-panel.clientHeight)/2;
  }
  function show(i){
    current=(i+photos.length)%photos.length;
    const original=photos[current].querySelector('img');
    const fig=original.closest('figure');
    const img=original.cloneNode();
    img.loading='eager';
    const turned=fig.classList.contains('turned');
    frame.classList.toggle('turned',turned);
    const r=Number(img.getAttribute('width'))/Number(img.getAttribute('height'));
    frame.style.setProperty('--ratio',turned?1/r:r);
    frame.replaceChildren(img);
    const caption=fig.querySelector('figcaption');
    viewer.querySelector('.viewer-caption').textContent=fig.querySelectorAll('img').length===1?caption.textContent:img.alt;
    viewer.querySelector('#position').textContent=(current+1)+' / '+photos.length;
    magnify(false);
  }
  document.querySelectorAll('.note-figure .enlarge').forEach(trigger=>{
    trigger.onclick=()=>{
      photos=[...trigger.closest('article').querySelectorAll('.enlarge')];
      viewer.showModal();
      show(photos.indexOf(trigger));
    };
  });
  const toggle=()=>magnify(!frame.classList.contains('zoomed'));
  frame.onclick=toggle;
  zoom.onclick=toggle;
  action('close').onclick=()=>viewer.close();
  action('prev').onclick=()=>show(current-1);
  action('next').onclick=()=>show(current+1);
  panel.onclick=e=>{if(e.target===panel)viewer.close()};
  viewer.addEventListener('keydown',e=>{
    if(frame.classList.contains('zoomed'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      show(current+(e.key==='ArrowRight'?1:-1));
    }
  });
  addEventListener('hashchange',()=>{if(viewer.open)viewer.close()});
  viewer.onclose=()=>{frame.replaceChildren();photos=[]};
})();

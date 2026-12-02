(() => {
  const mast=document.querySelector('.mast'), cover=document.querySelector('.cover-track');
  const reader=document.querySelector('.reading'), frame=document.querySelector('.surface-frame');
  const menu=document.querySelector('.mobile-menu'), toggle=document.querySelector('.menu-toggle');
  const small=matchMedia('(max-width: 820px), (pointer: coarse)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const chapters=[...document.querySelectorAll('.chapter')];
  const links=[...document.querySelectorAll('.mast nav a, .reader-index nav a')];
  const progressBar=document.querySelector('.reading-progress'), percent=document.querySelector('#percent');
  function menuOpen(open) {
    menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    toggle.lastElementChild.textContent=open?'−':'＋';
  }
  toggle.addEventListener('click',()=>menuOpen(menu.hidden));
  document.addEventListener('click',e=>{if(e.target.closest('.mobile-menu a') || !mast.contains(e.target))menuOpen(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && !menu.hidden){menuOpen(false);toggle.focus();}});
  const clamp=v=>Math.min(1,Math.max(0,v));
  function readingState() {
    const y=window.scrollY, start=reader.offsetTop;
    const value=clamp((y-start+mast.offsetHeight)/(document.documentElement.scrollHeight-innerHeight-start+mast.offsetHeight));
    mast.classList.toggle('read-mode',y>=start-80);
    progressBar.style.transform='scaleX('+value+')';percent.textContent=Math.round(value*100)+'%';
    const current=chapters.findLast(ch=>ch.getBoundingClientRect().top<=mast.offsetHeight+innerHeight*.2);
    links.forEach(a=>{
      const number=Number(a.hash.split('-').pop());
      const id=current?Number(current.id.split('-').pop()):0;
      const match=number===id || (a.closest('.top-nav')&&number===3&&id>=3&&id<=5);
      if(match)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    });
  }
  let readingQueued=false;
  function queueReading(){if(!readingQueued){readingQueued=true;requestAnimationFrame(()=>{readingQueued=false;readingState();});}}
  addEventListener('scroll',queueReading,{passive:true});addEventListener('resize',queueReading);
  new ResizeObserver(queueReading).observe(reader);readingState();

  function loadScript(src) {
    return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.head.append(script);});
  }
  let phase=0, mobileView, view, loading;
  function lightweight() {
    if(mobileView)return mobileView;
    const img=frame.querySelector('img'), canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;

    function paint() {
      if(!img.naturalWidth || !frame.clientWidth || reduced.matches || canvas.hidden)return;
      const w=frame.clientWidth,h=frame.clientHeight,dpr=Math.min(devicePixelRatio,1.25);
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
        canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      }
      const fit=Math.min(w/img.naturalWidth,h/img.naturalHeight);
      const scale=fit*Math.pow(22,.55*phase+.45*phase*phase);
      const wellX=.49,wellY=.573;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      const drawW=img.naturalWidth*scale,drawH=img.naturalHeight*scale;
      ctx.drawImage(img,(w-img.naturalWidth*fit)/2+(img.naturalWidth*fit-drawW)*wellX,(h-img.naturalHeight*fit)/2+(img.naturalHeight*fit-drawH)*wellY,drawW,drawH);
      frame.classList.add('has-gl');
    }
    frame.append(canvas);img.addEventListener('load',paint);
    new ResizeObserver(paint).observe(frame);
    mobileView={canvas,update(p,visible){if(visible)paint();}};
    paint();return mobileView;
  }
  async function startFrontier() {
    const useGL=!small.matches && !reduced.matches;
    if (useGL && !window.frontier3D) {
      loading ??= loadScript('assets/lib/three.min.js').then(()=>loadScript('frontier.js')).catch(()=>{});
      await loading;
    }
    const useDesktop=!small.matches && !reduced.matches && window.frontier3D;
    view=reduced.matches?null:(useDesktop?window.frontier3D:lightweight());
    for(const candidate of [mobileView,window.frontier3D]){
      if(!candidate)continue;
      candidate.canvas.hidden=candidate!==view;
      candidate.update(phase,candidate===view && phase<.995);
    }
    frame.classList.toggle('has-gl',Boolean(view));
  }
  small.addEventListener('change',startFrontier);

  let animation;
  function setupScroll() {
    animation?.scrollTrigger?.kill();animation?.kill();
    const animated=!reduced.matches && window.gsap && window.ScrollTrigger;
    cover.classList.toggle('is-animated',Boolean(animated));
    const copy=document.querySelector('.hero-copy'), footer=document.querySelector('.cover-footer');
    const ornaments=document.querySelectorAll('.surface-key,.hero-axis'), quotes=document.querySelectorAll('.passage p');
    if(!animated){
      for(const el of [frame,copy,footer,...ornaments,...quotes])el.removeAttribute('style');
      phase=0;view?.update(0,true);queueReading();return;
    }
    const state={p:0};
    gsap.registerPlugin(ScrollTrigger);
    animation=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:cover,start:'top top',end:'bottom bottom',scrub:1,invalidateOnRefresh:true},
      onUpdate(){phase=state.p;view?.update(phase,phase<.995);}});
    animation.to(state,{p:1,duration:1},0)
      .to([copy,footer,...ornaments],{opacity:0,duration:.13},0)
      .to(frame,{x:()=>-frame.clientWidth*.17,y:()=>-frame.clientHeight*.09,duration:.78},0)
      .to(frame,{opacity:.34,duration:.22},.02)
      .to(quotes[0],{opacity:1,duration:.09},.105).to(quotes[0],{opacity:0,duration:.075},.30)
      .to(quotes[1],{opacity:1,duration:.09},.40).to(quotes[1],{opacity:0,duration:.12},.635)
      .to(frame,{opacity:0,duration:.22},.71);
    queueReading();
  }
  setupScroll();startFrontier();
  reduced.addEventListener('change',()=>{setupScroll();startFrontier();});
  document.fonts.ready.then(()=>{window.ScrollTrigger?.refresh();queueReading();});
})();

/* SOKRAT — Chapters in Stone. Vanilla JS, no dependencies.
   Motion = transform / clip-path / opacity only, driven by one rAF loop. */
(function(){
'use strict';
var d=document,root=d.documentElement;
var $=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
var AR=root.lang==='ar',RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};
var desk=function(){return innerWidth>=900};
root.classList.add('js');

/* ---- cinematic intro: edited video reel (muted, looping) + SOKRAT reveal; stays until ENTER (once per session) ---- */
var heroArm=null;
(function(){
  var el=$('#intro');if(!el||!root.classList.contains('intro-on'))return;
  el.setAttribute('tabindex','-1');
  var bg=$('.in-bg',el),poster=$('.in-poster',el),btn=$('#introEnter'),vid=null,ended=false,started=false;
  var rest=$$('body > *').filter(function(n){return n!==el&&n.tagName!=='SCRIPT'});
  rest.forEach(function(n){n.setAttribute('inert','')});
  /* video: only when motion is allowed and data saving is off; poster stays as the fallback */
  function mkVideo(){
    var sv=navigator.connection&&navigator.connection.saveData;
    if(RM||sv||!bg)return;
    var land=matchMedia('(min-aspect-ratio:1/1)').matches,base=(AR?'../':'')+'assets/video/intro-'+(land?'desktop':'mobile')+'.mp4';
    vid=d.createElement('video');vid.className='in-vid';
    vid.muted=true;vid.defaultMuted=true;vid.loop=true;vid.autoplay=true;vid.playsInline=true;vid.preload='auto';
    vid.setAttribute('muted','');vid.setAttribute('playsinline','');vid.setAttribute('aria-hidden','true');vid.tabIndex=-1;
    vid.addEventListener('playing',function(){vid.classList.add('on')});
    vid.addEventListener('error',function(){vid.classList.remove('on')});
    vid.src=base;bg.appendChild(vid);
    var p=vid.play();if(p&&p.catch)p.catch(function(){/* autoplay blocked: poster remains */});
  }
  function start(){
    if(started)return;started=true;el.classList.add('run');
    mkVideo();
    try{el.focus({preventScroll:true})}catch(e){}
  }
  if(poster.complete)start();else{poster.addEventListener('load',start);poster.addEventListener('error',start);setTimeout(start,1800)}
  d.addEventListener('visibilitychange',function(){if(ended||!vid)return;if(d.hidden)vid.pause();else{var p=vid.play();if(p&&p.catch)p.catch(function(){})}});
  if(!RM&&matchMedia('(hover:hover)').matches){
    var pq=0,px=0,py=0;
    el.addEventListener('pointermove',function(e){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1;if(!pq){pq=1;requestAnimationFrame(function(){pq=0;el.style.setProperty('--mx',px.toFixed(3));el.style.setProperty('--my',py.toFixed(3))})}});
  }
  function enter(){
    if(ended)return;ended=true;
    try{sessionStorage.setItem('sk-intro','1')}catch(e){}
    el.classList.add('go');
    setTimeout(function(){dispatchEvent(new Event('sk-enter'))},RM?80:620);
    setTimeout(function(){
      if(vid){vid.pause();vid.removeAttribute('src');vid.load()}
      root.classList.remove('intro-on');
      rest.forEach(function(n){n.removeAttribute('inert')});
      if(el.parentNode)el.parentNode.removeChild(el);
      var m=$('#main');if(m){m.setAttribute('tabindex','-1');try{m.focus({preventScroll:true})}catch(e){}}
    },RM?480:1700);
  }
  btn.addEventListener('click',enter);
  el.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();enter()}
    else if(e.key==='Tab'){e.preventDefault();btn.focus()}
  });
})();

/* ---- hero: reveal the name once the cut-out is decoded (and once the intro has been left) ---- */
var hero=$('.hero');
if(hero){
  var cut=$('.cut',hero),shown=false;
  var show=function(){if(!shown){shown=true;hero.classList.add('ready')}};
  var arm=function(){
    if(!cut||(AR&&!desk())||cut.complete)show();
    else{cut.addEventListener('load',show);cut.addEventListener('error',show);setTimeout(show,2500)}
  };
  if(root.classList.contains('intro-on'))addEventListener('sk-enter',arm,{once:true});else arm();
  if(!RM){
    if(matchMedia('(hover:hover)').matches){var hq=0,hx=0,hy=0;
      hero.addEventListener('pointermove',function(e){hx=e.clientX/innerWidth*2-1;hy=e.clientY/innerHeight*2-1;if(!hq){hq=1;requestAnimationFrame(function(){hq=0;hero.style.setProperty('--hx',hx.toFixed(3));hero.style.setProperty('--hy',hy.toFixed(3))})}});
      hero.addEventListener('pointerleave',function(){hero.style.setProperty('--hx',0);hero.style.setProperty('--hy',0)});}
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){hero.classList.toggle('off',!es[0].isIntersecting)}).observe(hero);
  }
}

/* ---- scroll loop ---- */
var stages=$$('.stage'),pin=$('.turn-pin'),track=$('.turn',pin||d),bar=$('.turn-bar i'),hd=$('#hd');
var lastY=0,tick=false,navEls=$$('[data-nav]');
var pars=$$('.ch .ph');pars.forEach(function(e,i){e._sp=[.07,-.05,.1][i%3]});
function ease(p){return p*p*(3-2*p)}
function prog(el){var r=el.getBoundingClientRect(),t=el.offsetHeight-innerHeight;return t>0?clamp(-r.top/t,0,1):1}
function near(el){var r=el.getBoundingClientRect();return r.bottom>-200&&r.top<innerHeight+200}
function update(){
  tick=false;var y=scrollY;
  if(hd){
    hd.classList.toggle('top',y<innerHeight*.6);
  }
  lastY=y;navTheme();
  if(RM)return;
  if(hero&&desk()&&y<innerHeight*1.3)hero.style.setProperty('--sy',y);
  for(var i=0;i<stages.length;i++){
    var s=stages[i];if(!near(s))continue;
    var p=ease(prog(s));
    s.style.setProperty('--p',p.toFixed(4));
    if(s.dataset.stage==='lights')s.style.setProperty('--q',clamp((p-.42)/.58,0,1).toFixed(4));
  }
  if(!RM){for(var k=0;k<pars.length;k++){var pe=pars[k];if(!near(pe))continue;var pr=pe.getBoundingClientRect();pe.style.setProperty('--py',(-(pr.top+pr.height/2-innerHeight/2)*(desk()?pe._sp:pe._sp*.5)).toFixed(1))}}
  if(pin&&desk()&&near(pin)){
    var tp=prog(pin),max=Math.max(0,track.scrollWidth-pin.clientWidth+parseFloat(getComputedStyle(track).paddingInlineStart||0)*0);
    var sh=Math.max(0,track.scrollWidth-innerWidth);
    pin.style.setProperty('--tx',((AR?1:-1)*tp*sh).toFixed(1)+'px');
    track.style.setProperty('--tx',((AR?1:-1)*tp*sh).toFixed(1)+'px');
    pin.style.setProperty('--tp',(.12+.88*tp).toFixed(3));
    if(bar)bar.parentNode.parentNode.style.setProperty('--tp',(.12+.88*tp).toFixed(3));
  }
}
function req(){if(!tick){tick=true;requestAnimationFrame(update)}}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);
if(track){track.addEventListener('scroll',function(){
  if(desk())return;var m=track.scrollWidth-track.clientWidth;
  bar&&bar.parentNode.parentNode.style.setProperty('--tp',(.34+.66*(m>0?Math.abs(track.scrollLeft)/m:0)).toFixed(3));
},{passive:true})}
update();

/* header theme follows the section underneath (computed in the scroll loop) */
function navTheme(){
  if(!hd)return;var t=null;
  for(var i=0;i<navEls.length;i++){var r=navEls[i].getBoundingClientRect();if(r.top<=36&&r.bottom>36)t=navEls[i].dataset.nav}
  if(t&&hd.dataset.t!==t)hd.dataset.t=t;
}


/* ---- language toggle: same place, same moment ---- */
var SECS=function(){return $$('main>section,main>.stage')};
(function(){
  var pos=null;try{pos=JSON.parse(sessionStorage.getItem('sk-pos')||'null')}catch(e){}
  if(pos){
    var done=function(){root.classList.add('lsw-out');setTimeout(function(){root.classList.remove('lsw-in','lsw-out');try{sessionStorage.removeItem('sk-pos')}catch(e){}},560)};
    try{
      var el=d.getElementById(pos.id);
      if(el){
        if('scrollRestoration' in history)history.scrollRestoration='manual';
        var r=el.getBoundingClientRect(),top=r.top+scrollY;
        scrollTo({top:Math.max(0,top+pos.off*el.offsetHeight-innerHeight*.3),behavior:'instant'});
        update();
      }
    }catch(e){}
    requestAnimationFrame(function(){requestAnimationFrame(done)});
  }
  var sw=$('[data-switch]');if(!sw)return;
  sw.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
    e.preventDefault();
    var vy=scrollY+innerHeight*.3,hit=null;
    SECS().forEach(function(s){var r=s.getBoundingClientRect(),t=r.top+scrollY;if(vy>=t&&vy<t+s.offsetHeight)hit={id:s.id,off:(vy-t)/Math.max(1,s.offsetHeight)}});
    if(!hit)hit={id:'top',off:0};
    try{sessionStorage.setItem('sk-pos',JSON.stringify(hit))}catch(e){}
    var cv=d.createElement('div');cv.className='lsw';d.body.appendChild(cv);
    requestAnimationFrame(function(){cv.classList.add('on')});
    setTimeout(function(){location.href=sw.href},RM?0:280);
  });
  addEventListener('pageshow',function(e){if(e.persisted){$$('.lsw').forEach(function(x){x.remove()});root.classList.remove('lsw-in','lsw-out')}});
})();

/* ---- reveal-on-view + count up ---- */
function fmt(n){return AR?n.toLocaleString('ar-EG',{useGrouping:false}):String(n)}
if(!RM)['.ttl','#ugc-h','#ms-h','#cs-h','#cl-h','#st-h'].forEach(function(s){$$(s).forEach(function(e){e.classList.add('rv','mk')})});
if('IntersectionObserver' in window){
  var rv=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rv.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  var obsRv=function(){$$('.rv').forEach(function(el){rv.observe(el)})};
  if(root.classList.contains('intro-on'))addEventListener('sk-enter',obsRv,{once:true});else obsRv();
  var cu=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;cu.unobserve(e.target);
    var el=e.target,to=+el.dataset.count;if(RM){return}
    var t0=performance.now(),dur=1400;
    (function f(t){var k=clamp((t-t0)/dur,0,1);el.textContent=(el.hasAttribute('data-lat')?String:fmt)(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(f)})(t0);
  })},{threshold:.4});
  $$('[data-count]').forEach(function(el){cu.observe(el)});
}else{$$('.rv').forEach(function(el){el.classList.add('in')})}

/* ---- spotlight on the lamp portrait (desktop pointer) ---- */
var spot=$('[data-spot]');
if(spot&&matchMedia('(pointer:fine)').matches&&!RM){
  spot.addEventListener('pointermove',function(e){
    var r=spot.getBoundingClientRect();
    spot.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');
    spot.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');
  });
}

/* ---- magnetic links (fine pointers only) ---- */
if(matchMedia('(pointer:fine)').matches&&!RM){
  $$('.mag').forEach(function(el){
    el.addEventListener('pointermove',function(e){
      var r=el.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/r.width,y=(e.clientY-(r.top+r.height/2))/r.height;
      el.style.transform='translate('+(x*8).toFixed(1)+'px,'+(y*6).toFixed(1)+'px)';
    });
    el.addEventListener('pointerleave',function(){el.style.transform=''});
  });
}

/* ---- lightbox ---- */
var lb,lbImg,lbCnt,lbList=[],lbI=0,lbFrom=null;
function buildLb(){
  lb=d.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
  lb.innerHTML='<button type="button" class="x" aria-label="'+(AR?'إغلاق':'Close')+'">&times;</button><button type="button" class="pv" aria-label="'+(AR?'السابق':'Previous')+'">'+(AR?'→':'←')+'</button><img alt=""><button type="button" class="nx" aria-label="'+(AR?'التالي':'Next')+'">'+(AR?'←':'→')+'</button><p class="cnt lab"></p>';
  d.body.appendChild(lb);lbImg=$('img',lb);lbCnt=$('.cnt',lb);
  $('.x',lb).onclick=closeLb;$('.pv',lb).onclick=function(){go(-1)};$('.nx',lb).onclick=function(){go(1)};
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
  var sx=null;
  lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)go((dx<0?1:-1)*(AR?-1:1))});
  d.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open'))return;
    if(e.key==='Escape')closeLb();
    else if(e.key==='ArrowRight')go(AR?-1:1);
    else if(e.key==='ArrowLeft')go(AR?1:-1);
    else if(e.key==='Tab'){
      var f=$$('button',lb),i=f.indexOf(d.activeElement);e.preventDefault();
      f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();
    }
  });
}
function paint(){
  var it=lbList[lbI];lbImg.src=it.src;lbImg.alt=it.alt;
  lbCnt.textContent=(AR?(lbI+1).toLocaleString('ar-EG')+' / '+lbList.length.toLocaleString('ar-EG'):(lbI+1)+' / '+lbList.length);
  var one=lbList.length<2;$('.pv',lb).style.display=$('.nx',lb).style.display=one?'none':'';
}
function go(n){lbI=(lbI+n+lbList.length)%lbList.length;paint()}
function openLb(list,i){
  if(!lb)buildLb();lbList=list;lbI=i;lbFrom=d.activeElement;paint();
  lb.classList.add('open');d.body.style.overflow='hidden';$('.x',lb).focus();
}
function closeLb(){lb.classList.remove('open');d.body.style.overflow='';lbImg.removeAttribute('src');if(lbFrom&&lbFrom.focus)lbFrom.focus()}
function itemOf(b){var im=$('img',b);return{src:b.dataset.full,alt:b.dataset.alt||(im?im.alt:'')}}
d.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-lb]');if(!b)return;
  var g=b.closest('[data-lbgroup]');
  var all=g?$$('[data-lb]',g):[b];all=all.filter(function(x){return !x.classList.contains('hide')});
  openLb(all.map(itemOf),Math.max(0,all.indexOf(b)));
});

/* ---- contact sheet ---- */
var sheet=$('#sheet');
if(sheet){
  var frames=$$('.fr',sheet),pI=$('#prevImg'),pN=$('#prevN'),pC=$('#prevC'),pB=$('#prevBtn'),cur=frames[0];
  var chapName={};$$('.chip').forEach(function(c){chapName[c.dataset.f]=c.textContent});
  var select=function(f){
    cur=f;frames.forEach(function(x){x.classList.toggle('on',x===f)});
    pI.src=f.dataset.big;pI.alt=f.dataset.alt;pN.textContent=f.dataset.n;pC.textContent=chapName[f.dataset.cat]||'';
  };
  frames.forEach(function(f){
    f.addEventListener('mouseenter',function(){if(desk())select(f)});
    f.addEventListener('focus',function(){if(desk())select(f)});
  });
  pB.addEventListener('click',function(){
    var vis=frames.filter(function(x){return !x.classList.contains('hide')});
    openLb(vis.map(itemOf),Math.max(0,vis.indexOf(cur)));
  });
  $$('.chip').forEach(function(c){c.addEventListener('click',function(){
    $$('.chip').forEach(function(x){x.setAttribute('aria-pressed',x===c)});
    var k=c.dataset.f,first=null;
    frames.forEach(function(f){var h=!(k==='all'||f.dataset.cat===k);f.classList.toggle('hide',h);if(!h&&!first)first=f});
    if(first)select(first);
  })});
  select(frames[0]);
}

/* ---- video ---- */
var ph=$('[data-video]');
if(ph){
  var v=$('video',ph),pb=$('.play',ph),pre=false,live=false;
  var nav=navigator.connection||{},canPre=!RM&&!nav.saveData&&'IntersectionObserver' in window;
  /* silent looping preview of the first seconds (the talk-to-camera hook); a click restarts with the original Arabic audio */
  function preview(){if(pre||live)return;pre=true;v.muted=true;v.loop=false;v.preload='auto';ph.classList.add('prev');var p=v.play();if(p&&p.catch)p.catch(function(){pre=false;ph.classList.remove('prev')})}
  function stopPre(){pre=false;ph.classList.remove('prev')}
  v.addEventListener('timeupdate',function(){if(pre&&v.currentTime>6){v.currentTime=0}});
  pb.addEventListener('click',function(){live=true;stopPre();ph.classList.add('playing');v.muted=false;v.currentTime=0;v.controls=true;var p=v.play();if(p&&p.catch)p.catch(function(){})});
  v.addEventListener('ended',function(){live=false;ph.classList.remove('playing');v.controls=false;v.muted=true;v.load();if(inView)preview()});
  var inView=false;
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){inView=es[0].isIntersecting;if(!inView){if(!v.paused)v.pause();if(pre)stopPre()}else if(canPre&&!live)preview()},{threshold:.25}).observe(ph);
}

/* ---- copy email ---- */
$$('[data-copy]').forEach(function(b){
  var label=b.textContent;
  b.addEventListener('click',function(){
    var t=b.dataset.copy;
    var ok=function(){b.textContent=b.dataset.ok;setTimeout(function(){b.textContent=label},1800)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){fallback(t);ok()});
    else{fallback(t);ok()}
  });
});
function fallback(t){var a=d.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';d.body.appendChild(a);a.select();try{d.execCommand('copy')}catch(e){}a.remove()}
})();

/* ---- image readiness: never show a blurred backdrop without its sharp photo, and preload below-the-fold photos in the background ---- */
(function(){
  var d=document,nav=navigator.connection||{};
  function ready(img,fn){
    if(img.complete&&img.naturalWidth){fn();return}
    img.addEventListener('load',fn,{once:true});
    img.addEventListener('error',fn,{once:true});
  }
  /* 1. a blur layer only shows once its sharp sibling is in */
  [].forEach.call(d.querySelectorAll('.bl'),function(bl){
    var box=bl.parentNode,fg=box.querySelector('.fg');
    if(!fg){box.classList.add('ld');return}
    ready(fg,function(){
      var go=function(){box.classList.add('ld')};
      if(fg.decode){fg.decode().then(go,go)}else go();
    });
  });
  /* 2. promote lazy images to eager, a few at a time, in page order (skipped on Save-Data / very slow links) */
  if(nav.saveData||/(^|-)2g$/.test(nav.effectiveType||''))return;
  var q=[].slice.call(d.querySelectorAll('img[loading="lazy"]')),busy=0,MAX=3,started=false;
  function pump(){
    while(busy<MAX&&q.length){
      var im=q.shift();
      if(im.complete&&im.naturalWidth)continue;
      busy++;im.loading='eager';
      (function(i){var done=function(){busy--;pump()};i.addEventListener('load',done,{once:true});i.addEventListener('error',done,{once:true})})(im);
    }
  }
  function start(){if(started)return;started=true;pump()}
  /* wait until the intro is left (or straight away if there is none) */
  if(d.documentElement.classList.contains('intro-on'))addEventListener('sk-enter',function(){setTimeout(start,300)},{once:true});
  else if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:1500});else setTimeout(start,800);
  setTimeout(start,9000);
})();

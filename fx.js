/* fx: nav state over the dark hero + a soft glow that follows the cursor */
(function(){
  var b=document.body;if(!b.classList.contains('fx'))return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
  var hero=document.querySelector('.v2-hero,.cs-hero,.pageintro,.vd-hero,.ab5-open');
  function onScroll(){b.classList.toggle('fx-scrolled',window.scrollY>12)}
  onScroll();addEventListener('scroll',onScroll,{passive:true});
  function dark(){if(hero)b.classList.toggle('fx-dark',hero.getBoundingClientRect().bottom>64)}
  dark();addEventListener('scroll',dark,{passive:true});addEventListener('resize',dark);
  if(!hero||!hero.classList.contains('v2-hero'))return;
  var g=document.createElement('div');g.className='fx-glow';g.setAttribute('aria-hidden','true');hero.prepend(g);
  var tx=hero.clientWidth*.25,ty=hero.clientHeight*.35,x=tx,y=ty,raf=0;
  function tick(){x+=(tx-x)*.06;y+=(ty-y)*.06;g.style.setProperty('--gx',x+'px');g.style.setProperty('--gy',y+'px');
    if(Math.abs(tx-x)>.5||Math.abs(ty-y)>.5)raf=requestAnimationFrame(tick);else raf=0}
  function move(e){if(reduce&&reduce.matches)return;var r=hero.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;if(!raf)raf=requestAnimationFrame(tick)}
  hero.addEventListener('pointermove',move);
  tick();
})();
/* Work page lane filter */
(function(){
  var bar=document.querySelector('[data-filter]');if(!bar)return;
  var btns=[].slice.call(bar.querySelectorAll('[data-f]')),rows=[].slice.call(document.querySelectorAll('.hc-row[data-lane]'));
  function set(f){
    btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===f?'true':'false')});
    var n=0;rows.forEach(function(r){var on=f==='all'||r.dataset.lane.split(' ').indexOf(f)>-1;r.hidden=!on;if(on){n++;var i=r.querySelector('.idx');if(i)i.textContent=(n<10?'0':'')+n}});
    if(history.replaceState)history.replaceState(null,'',f==='all'?location.pathname:'#'+f);
  }
  btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.f)})});
  var h=(location.hash||'').slice(1);if(btns.some(function(b){return b.dataset.f===h}))set(h);
})();

/* open a folded "full story" when a link points inside it */
(function(){
  function reveal(el){var d=el&&el.closest&&el.closest('details.fold');if(d&&!d.open){d.open=true;}}
  function fromHash(){if(!location.hash)return;var el=null;try{el=document.querySelector(location.hash)}catch(e){}if(el){reveal(el);setTimeout(function(){el.scrollIntoView({block:'start'})},60)}}
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var el=null;try{el=document.querySelector(a.getAttribute('href'))}catch(x){}if(el)reveal(el)});
  document.querySelectorAll('details.fold').forEach(function(d){d.addEventListener('toggle',function(){if(d.open){d.querySelectorAll('[data-v2rv]').forEach(function(x){x.classList.add('is-in','v2-in','in')});window.dispatchEvent(new Event('resize'));window.dispatchEvent(new Event('scroll'))}})});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fromHash);else fromHash();
  window.addEventListener('hashchange',fromHash);
})();

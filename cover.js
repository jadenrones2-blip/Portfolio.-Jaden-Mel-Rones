/* cover: nav turns light over the homepage photo, dark once past it */
(function(){
  var b=document.body,hero=document.querySelector('.cv-hero');if(!hero)return;
  function upd(){b.classList.toggle('cv-over',hero.getBoundingClientRect().bottom>70)}
  upd();addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
})();

/* Marketing rail: arrow buttons, and videos play only while visible */
(function(){
  var rail=document.querySelector('.cv-rail');if(!rail)return;
  [].forEach.call(document.querySelectorAll('[data-rail]'),function(b){b.addEventListener('click',function(){rail.scrollBy({left:parseInt(b.dataset.rail,10)*rail.clientWidth*.8,behavior:'smooth'})})});
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduce||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&!v.closest('[hidden]'))v.play().catch(function(){});else v.pause()})},{threshold:.35});
  [].forEach.call(document.querySelectorAll('video[data-inview]'),function(v){io.observe(v)});
  [].forEach.call(document.querySelectorAll('[data-show]'),function(b){b.addEventListener('click',function(){setTimeout(function(){[].forEach.call(document.querySelectorAll('video[data-inview]'),function(v){if(v.closest('[hidden]'))v.pause();else{var r=v.getBoundingClientRect();if(r.right>0&&r.left<innerWidth&&r.top<innerHeight&&r.bottom>0)v.play().catch(function(){})}})},60)})});
})();

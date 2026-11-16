(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els=[].slice.call(document.querySelectorAll('[data-v2rv]'));
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    els.forEach(function(el){io.observe(el)});
  }else els.forEach(function(el){el.classList.add('in')});

  // Step bar: highlight current step on scroll
  var bar=document.querySelector('[data-stepbar]');
  if(bar&&'IntersectionObserver' in window){
    var links=[].slice.call(bar.querySelectorAll('a'));
    var secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))}).filter(Boolean);
    var so=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){var id='#'+x.target.id;links.forEach(function(a){if(a.getAttribute('href')===id)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})}})},{rootMargin:'-40% 0px -55% 0px'});
    secs.forEach(function(s){so.observe(s)});
  }
  // Generic view toggles: [data-toggle] group with buttons[data-show], panels [data-view] in same [data-tgroup]
  [].slice.call(document.querySelectorAll('[data-tgroup]')).forEach(function(g){
    var bs=[].slice.call(g.querySelectorAll('[data-show]')),vs=[].slice.call(g.querySelectorAll('[data-view]'));
    function set(k){bs.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.show===k?'true':'false')});vs.forEach(function(v){v.hidden=v.dataset.view!==k})}
    bs.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.show)})});
    if(bs[0])set(bs[0].dataset.show);
  });
  var agent=document.querySelector('[data-agent]');
  if(agent)(function(){
  var log=agent.querySelector('.v2-agent-log'),btns=[].slice.call(agent.querySelectorAll('[data-q]'));
  var A={
    steps:['Where are the steps for a document update request?','They’re in the process guide, section 3. Confirm which form applies, collect signatures, then submit through the request queue.','Source · Process guide, section 3',false],
    approve:['Who approves an exception?','Exceptions go to the operations lead. This page was updated recently, so confirm with your manager.','Source · Policy page, recently updated',false],
    unknown:['When is next quarter’s project due?','I couldn’t find that in the sources I can use. Your team lead would know.','No source found',true]
  };
  function show(k){
    var d=A[k];if(!d)return;
    btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.q===k?'true':'false')});
    log.innerHTML='';
    var q=document.createElement('div');q.className='v2-agent-q';q.textContent=d[0];log.appendChild(q);
    var a=document.createElement('div');a.className='v2-agent-a';a.textContent=d[1];
    var s=document.createElement('span');s.className='v2-agent-src'+(d[3]?' none':'');s.textContent=d[2];a.appendChild(s);
    log.appendChild(a);
  }
  btns.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.q)})});
  show('steps');
  })();

  // Review exercise
  var ex=document.querySelector('[data-review]');
  if(ex)(function(){
    var lines=[].slice.call(ex.querySelectorAll('[data-line]')),fb=ex.querySelector('[data-fb]'),cnt=ex.querySelector('[data-found]'),rev=ex.querySelector('[data-revised]'),total=lines.filter(function(l){return l.dataset.issue}).length,found=0;
    lines.forEach(function(l){l.addEventListener('click',function(){
      fb.innerHTML='';var h=document.createElement('b');var p=document.createElement('p');
      if(l.dataset.issue){if(!l.classList.contains('hit')){l.classList.add('hit');found++}h.textContent=l.dataset.issue;}else{l.classList.add('ok');h.textContent='This one holds up.';}
      p.textContent=l.dataset.why;fb.appendChild(h);fb.appendChild(p);
      cnt.textContent=found+' of '+total+' found';
      if(found===total){rev.hidden=false;ex.classList.add('done')}
    })});
    ex.querySelector('[data-reset]').addEventListener('click',function(){found=0;lines.forEach(function(l){l.classList.remove('hit','ok')});fb.innerHTML='<p>Pick a line in the draft.</p>';cnt.textContent='0 of '+total+' found';rev.hidden=true;ex.classList.remove('done')});
  })();
})();

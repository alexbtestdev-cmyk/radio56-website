(function(){
'use strict';
var doc=document, root=doc.documentElement;
function $(s,r){return (r||doc).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||doc).querySelectorAll(s));}
function guard(fn){try{fn();}catch(err){if(window.console&&console.warn){console.warn(err);}}}
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function pad(n){return n<10?'0'+n:''+n;}

var RM=false; try{RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
function animOK(){return !RM;}

var MAIL='radio56@bk.ru';
var NAME={maxima:'Максима ФМ',energy:'Радио Энерджи',humor:'Юмор ФМ',iskatel:'Искатель'};
var FREQ={maxima:'100.2',energy:'103.3',humor:'103.8',iskatel:'106.8'};
var CITIES={maxima:2,energy:3,humor:3,iskatel:1};
var BLOCKS={maxima:[10,30,50],energy:[15,40],humor:[10,40],iskatel:[19,45]};
var CVAR={maxima:'--st-max',energy:'--st-enr',humor:'--st-hum',iskatel:'--st-isk'};
var ORDER=['maxima','energy','humor','iskatel'];
var CV={};
function colorOf(v){try{return (getComputedStyle(root).getPropertyValue(v)||'').trim()||'#0F4C81';}catch(e){return '#0F4C81';}}
function readColors(){for(var k in CVAR){CV[k]=colorOf(CVAR[k]);}}
var sel='maxima';

var SEC={'about':'--prim','stations':'--sel','geography':'--info','advertisers':'--amber2','contacts':'--prim2','rates':'--amber2','packs':'--prim','special':'--ok','network':'--st-enr','terms':'--info'};
var activeSec='';
function paintAccent(){
  var v=SEC[activeSec]||'--prim';
  var c=(v==='--sel')?(CV[sel]||colorOf('--st-max')):colorOf(v);
  root.style.setProperty('--prog-c',c);
}
guard(readColors);

var eqList=[],raf=0,running=false,lastT=0;
var eqVisible=true,tickVisible=true,trow=null,ticker=null;
var tickHalf=0,tickOff=0,tickVel=0,tickDir=-1,tickHover=false;
var cars={};

function sizeEq(){
  var dpr=Math.min(window.devicePixelRatio||1,2);
  eqList.forEach(function(o){
    var w=o.el.clientWidth||300;
    o.el.width=Math.round(w*dpr);
    o.el.height=Math.round(56*dpr);
    o.ctx.setTransform(dpr,0,0,dpr,0,0);
    o.w=w;o.h=56;
  });
}
function hash(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function sig(id,i,n,t){
  var u=i/n,v;
  if(id==='energy'){v=.35+.5*Math.abs(Math.sin(t*3.4+u*11))+.15*Math.sin(t*7+u*23);}
  else if(id==='humor'){var g=(Math.sin(t*1.7+u*2.5)>0?1:.35);v=(.3+.5*Math.abs(Math.sin(t*2.6+u*9)))*g;}
  else if(id==='iskatel'){v=.22+.32*Math.abs(Math.sin(t*1.2+u*5));if(hash(i+Math.floor(t*2))>.86){v+=.4;}}
  else{v=.34+.42*Math.exp(-Math.pow((u-.45)*2.2,2))+.18*Math.abs(Math.sin(t*1.6+u*7));}
  return clamp(v*(.82+.3*hash(i)),.05,1);
}
function drawEq(o,t,instant){
  if(!o.w){return;}
  var ctx=o.ctx,n=30,gap=2,bw=(o.w-12)/n-gap,col=CV[o.id]||'#C81E24';
  ctx.clearRect(0,0,o.w,o.h);
  for(var i=0;i<n;i++){
    var target=sig(o.id,i,n,t);
    var prev=o.vals[i]===undefined?0:o.vals[i];
    o.vals[i]=instant?target:prev+(target-prev)*.18;
    var h=Math.max(3,o.vals[i]*(o.h-12)),x=6+i*(bw+gap),y=o.h-6-h;
    ctx.fillStyle=col;ctx.globalAlpha=.85;ctx.fillRect(x,y,bw,h);
    ctx.globalAlpha=.25;ctx.fillRect(x,o.h-4,bw,2);ctx.globalAlpha=1;
  }
}
function activeEqs(){
  return eqList.filter(function(o){var p=o.el.parentNode;return p&&p.classList.contains('on');});
}
function drawStatic(){activeEqs().forEach(function(o){drawEq(o,1.2,true);});}
function measureTicker(){if(trow){tickHalf=trow.scrollWidth/2;}}
function frame(now){
  raf=requestAnimationFrame(frame);
  var dt=lastT?Math.min((now-lastT)/1000,.05):0;
  lastT=now;
  if(eqVisible){activeEqs().forEach(function(o){drawEq(o,now/1000,false);});}
  if(trow&&tickVisible&&tickHalf>0){
    var target=tickHover?0:tickDir*58;
    tickVel+=(target-tickVel)*Math.min(1,dt*3.2);
    tickOff+=tickVel*dt;
    if(tickOff<=-tickHalf){tickOff+=tickHalf;}
    if(tickOff>0){tickOff-=tickHalf;}
    trow.style.transform='translate3d('+tickOff.toFixed(2)+'px,0,0)';
  }
}
function syncLoop(){
  var want=animOK()&&!doc.hidden&&((eqVisible&&eqList.length>0)||(tickVisible&&!!trow));
  if(want&&!running){running=true;lastT=0;raf=requestAnimationFrame(frame);}
  else if(!want&&running){running=false;cancelAnimationFrame(raf);raf=0;}
}

var SCR='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ0123456789#/·';
function scramble(el,text){
  if(!el){return;}
  if(el._raf){cancelAnimationFrame(el._raf);el._raf=0;}
  if(!animOK()){el.textContent=text;return;}
  var t0=performance.now();
  function step(now){
    var p=Math.min((now-t0)/460,1);
    var keep=Math.floor(p*text.length),out='';
    for(var i=0;i<text.length;i++){
      out+= i<keep?text[i]:(text[i]===' '?' ':SCR[(Math.random()*SCR.length)|0]);
    }
    el.textContent=out;
    if(p<1){el._raf=requestAnimationFrame(step);}
    else{el.textContent=text;el._raf=0;}
  }
  el._raf=requestAnimationFrame(step);
}
function sweepFreq(el,to){
  if(!el){return;}
  if(el._raf){cancelAnimationFrame(el._raf);el._raf=0;}
  var target=parseFloat(to);
  if(!animOK()){el.textContent=to;return;}
  var from=parseFloat(el.textContent);
  if(isNaN(from)){from=target;}
  var t0=performance.now();
  function step(now){
    var p=Math.min((now-t0)/420,1),e=1-Math.pow(1-p,3);
    el.textContent=(from+(target-from)*e).toFixed(1);
    if(p<1){el._raf=requestAnimationFrame(step);}
    else{el.textContent=to;el._raf=0;}
  }
  el._raf=requestAnimationFrame(step);
}
function lockName(el){
  if(!el||!animOK()){return;}
  el.classList.remove('tune-in');
  void el.offsetWidth;
  el.classList.add('tune-in');
}
function tuneReadout(id,changed){
  var fr=$('#drFreq'),nm=$('#drName'),sg=$('#drSig'),st=$('#stereo');
  if(sg){sg.setAttribute('data-n',String(CITIES[id]));sg.setAttribute('aria-label','Городов вещания: '+CITIES[id]);}
  if(!fr||!nm){return;}
  if(!changed){fr.textContent=FREQ[id];nm.textContent=NAME[id].toUpperCase();return;}
  sweepFreq(fr,FREQ[id]);
  scramble(nm,NAME[id].toUpperCase());
  if(st&&animOK()){
    st.classList.remove('flash');void st.offsetWidth;st.classList.add('flash');
    setTimeout(function(){st.classList.remove('flash');},900);
  }
}

function buildCarousel(key,vpId,trId){
  var vp=$('#'+vpId),tr=$('#'+trId);
  if(!vp||!tr){return null;}
  var real=$$('.cslide',tr);
  if(real.length<2){return null;}
  function mkClone(src){
    var c=src.cloneNode(true);
    c.removeAttribute('id');
    c.setAttribute('data-clone','1');
    c.setAttribute('aria-hidden','true');
    c.setAttribute('inert','');
    $$('[id]',c).forEach(function(n){n.removeAttribute('id');});
    return c;
  }
  tr.insertBefore(mkClone(real[real.length-1]),real[0]);
  tr.appendChild(mkClone(real[0]));
  var n=real.length;
  var c={vp:vp,tr:tr,n:n,pos:1,w:0};
  c.apply=function(anim){
    tr.style.transition=(anim&&animOK())?'transform .5s cubic-bezier(.2,.8,.25,1)':'none';
    tr.style.transform='translate3d('+(-c.pos*c.w)+'px,0,0)';
  };
  c.norm=function(){
    if(c.pos<=0){c.pos+=n;c.apply(false);}
    else if(c.pos>=n+1){c.pos-=n;c.apply(false);}
  };
  c.measure=function(){c.w=vp.clientWidth;c.apply(false);};
  c.goReal=function(i,anim){if(c.pos<=0||c.pos>=n+1){c.norm();}c.pos=1+i;c.apply(anim!==false);};
  c.step=function(d){
    if(c.pos<=0||c.pos>=n+1){c.norm();}
    c.pos+=d;c.apply(true);
    if(!animOK()){c.norm();}
  };
  tr.addEventListener('transitionend',function(e){
    if(e.target===tr&&e.propertyName==='transform'){c.norm();}
  });
  var st=null,suppress=false;
  vp.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse'&&e.button!==0){return;}
    suppress=false;
    st={x:e.clientX,y:e.clientY,t:Date.now(),base:-c.pos*c.w,lock:false,dx:0,id:e.pointerId};
  });
  vp.addEventListener('pointermove',function(e){
    if(!st){return;}
    var dx=e.clientX-st.x,dy=e.clientY-st.y;
    if(!st.lock){
      if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){
        st.lock=true;vp.classList.add('dragging');
        try{vp.setPointerCapture(st.id);}catch(err){}
        tr.style.transition='none';
      }else if(Math.abs(dy)>12){st=null;return;}
      else{return;}
    }
    if(e.cancelable){e.preventDefault();}
    st.dx=dx;
    var off=st.base+dx,min=-(n+1)*c.w;
    if(off>0){off*=.35;}
    if(off<min){off=min+(off-min)*.35;}
    tr.style.transform='translate3d('+off+'px,0,0)';
  },{passive:false});
  function finish(){
    if(!st){return;}
    var dx=st.dx,dt=Date.now()-st.t,v=dx/Math.max(dt,1),dir=0;
    if(st.lock){
      if(dx<-c.w*.16||v<-.45){dir=1;}
      else if(dx>c.w*.16||v>.45){dir=-1;}
      suppress=Math.abs(dx)>6;
      vp.classList.remove('dragging');
      if(dir){
        var cur=ORDER.indexOf(sel);
        selectSt(ORDER[(cur+dir+n)%n],dir);
      }else{c.apply(true);}
    }
    st=null;
  }
  vp.addEventListener('pointerup',finish);
  vp.addEventListener('pointercancel',function(){st=null;suppress=false;vp.classList.remove('dragging');c.apply(true);});
  vp.addEventListener('click',function(e){
    if(suppress){e.preventDefault();e.stopPropagation();suppress=false;}
  },true);
  vp.addEventListener('keydown',function(e){
    var cur=ORDER.indexOf(sel);
    if(e.key==='ArrowRight'){selectSt(ORDER[(cur+1)%n],1);e.preventDefault();}
    if(e.key==='ArrowLeft'){selectSt(ORDER[(cur-1+n)%n],-1);e.preventDefault();}
  });
  cars[key]=c;
  return c;
}

var scale=null,needle=null,needlePct=12.5,tuneT=0;
function placeNeedle(animate){
  if(!scale||!needle){return;}
  var w=scale.clientWidth,noAnim=!animate||!animOK();
  if(noAnim){needle.style.transition='none';}
  needle.style.transform='translate3d('+(w*needlePct/100-1.5)+'px,0,0)';
  if(noAnim){void needle.offsetWidth;needle.style.transition='';}
}
function moveRail(id){
  var ind=$('#railInd'),btn=$('.stb[data-st="'+id+'"]'),strip=$('#strail');
  if(!ind||!btn){return;}
  ind.style.width=btn.offsetWidth+'px';
  ind.style.background='var('+CVAR[id]+')';
  ind.style.transform='translate3d('+btn.offsetLeft+'px,0,0)';
  if(strip&&strip.scrollWidth>strip.clientWidth+4){
    var to=btn.offsetLeft-(strip.clientWidth-btn.offsetWidth)/2;
    if(strip.scrollTo){strip.scrollTo({left:to,behavior:animOK()?'smooth':'auto'});}
    else{strip.scrollLeft=to;}
  }
}
function selectSt(id,dir){
  if(NAME[id]===undefined){return;}
  var changed=(id!==sel),idx=ORDER.indexOf(id);
  sel=id;
  root.style.setProperty('--sel','var('+CVAR[id]+')');
  needlePct=12.5+idx*25;
  placeNeedle(true);
  if(needle&&changed&&animOK()){
    needle.classList.remove('tuning');void needle.offsetWidth;needle.classList.add('tuning');
    clearTimeout(tuneT);tuneT=setTimeout(function(){needle.classList.remove('tuning');},400);
  }
  $$('.stop').forEach(function(b){
    var on=b.getAttribute('data-st')===id;
    b.classList.toggle('on',on);
    b.setAttribute('aria-pressed',on?'true':'false');
    if(on&&changed&&animOK()){
      b.classList.remove('lock');void b.offsetWidth;b.classList.add('lock');
      setTimeout(function(){b.classList.remove('lock');},660);
    }
  });
  $$('.stb').forEach(function(b){
    var on=b.getAttribute('data-st')===id;
    b.classList.toggle('on',on);
    b.setAttribute('aria-selected',on?'true':'false');
    b.tabIndex=on?0:-1;
  });
  $$('.cslide').forEach(function(s){
    var key=s.getAttribute('data-d')||s.getAttribute('data-p');
    var on=key===id;
    s.classList.toggle('on',on);
    if(s.hasAttribute('data-clone')){return;}
    s.setAttribute('aria-hidden',on?'false':'true');
    if(on){s.removeAttribute('inert');}else{s.setAttribute('inert','');}
  });
  for(var k in cars){
    if(dir){cars[k].step(dir);}else{cars[k].goReal(idx,true);}
  }
  moveRail(id);
  tuneReadout(id,changed);
  if(changed){
    lockName($('.doss.on:not([data-clone]) .dname'));
    lockName($('.panel.on:not([data-clone]) h3'));
    eqList.forEach(function(o){if(o.id===id){o.vals=[];}});
    tickDayRule();
  }
  guard(sizeEq);
  if(!animOK()){drawStatic();}
  syncLoop();
  paintAccent();
  var st=$('#stStatus');
  if(st&&changed){st.textContent='Станция: '+NAME[id];}
}

guard(function(){
  var pop=$('#cpop'); if(!pop){return;}
  var ctxEl=$('#cpopCtx'),mail=$('#cpopMail'),closeBtn=$('#cpopX');
  var trigger=null,opened=false;
  function place(btn){
    var r=btn.getBoundingClientRect();
    var w=pop.offsetWidth,h=pop.offsetHeight;
    var left=clamp(r.left,12,Math.max(12,window.innerWidth-w-12));
    var top=r.bottom+8;
    if(top+h>window.innerHeight-12){
      var above=r.top-h-8;
      top=(above>=12)?above:clamp(window.innerHeight-h-12,12,Math.max(12,r.top-12));
    }
    pop.style.left=Math.round(left)+'px';
    pop.style.top=Math.round(top)+'px';
  }
  function open(btn){
    var ctx=btn.getAttribute('data-ctx')||'';
    if(ctxEl){ctxEl.textContent=ctx?('Вы смотрите: '+ctx):'Пн–Пт, 9:00–18:00';}
    if(mail){mail.href='mailto:'+MAIL+'?subject='+encodeURIComponent(ctx?('Запрос расчёта — '+ctx):'Запрос расчёта');}
    pop.hidden=false;
    place(btn);
    requestAnimationFrame(function(){pop.classList.add('open');});
    trigger=btn;opened=true;
    var first=pop.querySelector('.chpop-i');
    if(first){first.focus();}
  }
  function close(back){
    if(!opened){return;}
    opened=false;
    pop.classList.remove('open');
    var t=trigger;trigger=null;
    setTimeout(function(){pop.hidden=true;},animOK()?190:0);
    if(back&&t){try{t.focus();}catch(e){}}
  }
  doc.addEventListener('click',function(e){
    var b=e.target.closest('[data-contact]');
    if(b){
      e.preventDefault();
      if(opened&&trigger===b){close(true);}else{open(b);}
      return;
    }
    if(opened&&!e.target.closest('#cpop')){close(false);}
  });
  if(closeBtn){closeBtn.addEventListener('click',function(){close(true);});}
  $$('.chpop-i',pop).forEach(function(a){a.addEventListener('click',function(){close(false);});});
  doc.addEventListener('keydown',function(e){
    if(!opened){return;}
    if(e.key==='Escape'){e.preventDefault();close(true);return;}
    if(e.key==='Tab'){
      var f=$$('a[href],button',pop).filter(function(x){return x.offsetParent!==null;});
      if(!f.length){return;}
      var first=f[0],last=f[f.length-1];
      if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus();}
    }
  });
  window.addEventListener('scroll',function(){if(opened){close(false);}},{passive:true});
  window.addEventListener('resize',function(){if(opened){close(false);}});
});

guard(function(){
  var items=$$('[data-rv]');
  if(!items.length||!animOK()||!('IntersectionObserver' in window)){return;}
  items.forEach(function(el){el.classList.add('rvh');});
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.classList.remove('rvh');io.unobserve(en.target);}
    });
  },{threshold:.06,rootMargin:'0px 0px -50px 0px'});
  items.forEach(function(el){io.observe(el);});
});

guard(function(){
  var nodes=$$('[data-count]');
  if(!nodes.length||!animOK()||!('IntersectionObserver' in window)){return;}
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting){return;}
      io.unobserve(en.target);
      var el=en.target,to=parseInt(el.getAttribute('data-count'),10),suf=el.getAttribute('data-suf')||'',t0=0;
      if(isNaN(to)){return;}
      function fmt(v){return to>=1000?v.toLocaleString('ru-RU'):String(v);}
      function step(now){
        if(!t0){t0=now;}
        var p=Math.min((now-t0)/1200,1),e=1-Math.pow(1-p,3);
        el.textContent=fmt(Math.round(e*to))+(p>=1?suf:'');
        if(p<1){requestAnimationFrame(step);}
      }
      requestAnimationFrame(step);
    });
  },{threshold:.4});
  nodes.forEach(function(el){io.observe(el);});
});

guard(function(){
  scale=$('#scale');needle=$('#needle');
  if(needle){needle.style.left='0px';}
  buildCarousel('hero','heroCar','heroTrack');
  buildCarousel('port','portCar','portTrack');
  if(!$$('.stb').length&&!$$('.stop').length){return;}
  $$('.stb').forEach(function(b){
    b.addEventListener('keydown',function(e){
      var bs=$$('.stb'),i=bs.indexOf(b),t=-1;
      if(e.key==='ArrowRight'||e.key==='ArrowDown'){t=(i+1)%bs.length;}
      else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){t=(i-1+bs.length)%bs.length;}
      else if(e.key==='Home'){t=0;}
      else if(e.key==='End'){t=bs.length-1;}
      if(t>=0){e.preventDefault();selectSt(bs[t].getAttribute('data-st'));bs[t].focus();}
    });
  });
  $$('.stop,.stb').forEach(function(b){
    b.addEventListener('click',function(ev){ev.stopPropagation();selectSt(b.getAttribute('data-st'));});
  });
  $$('.cnav').forEach(function(b){
    b.addEventListener('click',function(ev){
      ev.stopPropagation();
      var d=parseInt(b.getAttribute('data-dir'),10)||1;
      var cur=ORDER.indexOf(sel);
      selectSt(ORDER[(cur+d+ORDER.length)%ORDER.length],d);
    });
  });
  if(scale){
    var dragging=false;
    function idxFromX(x){
      var r=scale.getBoundingClientRect();
      var t=clamp((x-r.left)/r.width,0,1);
      return clamp(Math.round((t*100-12.5)/25),0,3);
    }
    scale.addEventListener('pointerdown',function(e){
      if(e.target.closest('.stop')){return;}
      dragging=true;
      try{scale.setPointerCapture(e.pointerId);}catch(err){}
      selectSt(ORDER[idxFromX(e.clientX)]);
    });
    scale.addEventListener('pointermove',function(e){if(dragging){selectSt(ORDER[idxFromX(e.clientX)]);}});
    scale.addEventListener('pointerup',function(){dragging=false;});
    scale.addEventListener('pointercancel',function(){dragging=false;});
    scale.addEventListener('keydown',function(e){
      var i=ORDER.indexOf(sel);
      if(e.key==='ArrowRight'||e.key==='ArrowDown'){selectSt(ORDER[clamp(i+1,0,3)]);e.preventDefault();}
      if(e.key==='ArrowLeft'||e.key==='ArrowUp'){selectSt(ORDER[clamp(i-1,0,3)]);e.preventDefault();}
    });
  }
  for(var k in cars){cars[k].measure();}
  selectSt('maxima');
  placeNeedle(false);
});

guard(function(){
  $$('.eqc').forEach(function(c){
    var ctx=c.getContext('2d');
    if(ctx){eqList.push({el:c,ctx:ctx,id:c.getAttribute('data-eq'),vals:[]});}
  });
  trow=$('#trow');ticker=$('#ticker');
  if(eqList.length){sizeEq();drawStatic();}
  measureTicker();
  syncLoop();
  doc.addEventListener('visibilitychange',syncLoop);
  if(ticker){
    ticker.addEventListener('mouseenter',function(){tickHover=true;});
    ticker.addEventListener('mouseleave',function(){tickHover=false;});
  }
  if('IntersectionObserver' in window){
    var box=$('#selector');
    if(box){new IntersectionObserver(function(en){eqVisible=en[0].isIntersecting;syncLoop();},{threshold:0}).observe(box);}
    if(ticker){new IntersectionObserver(function(en){tickVisible=en[0].isIntersecting;syncLoop();},{threshold:0}).observe(ticker);}
  }
});

guard(function(){
  $$('.dots').forEach(function(box){
    if(box.children.length){return;}
    var n=parseInt(box.getAttribute('data-dots'),10)||0,b=parseInt(box.getAttribute('data-bonus'),10)||0;
    var frag=doc.createDocumentFragment();
    for(var i=0;i<n+b;i++){var s=doc.createElement('i');if(i>=n){s.className='bn';}frag.appendChild(s);}
    box.appendChild(frag);
  });
});

guard(function(){
  if(!$$('.clockcard').length){return;}
  function tick(){
    var d=new Date(),mins=d.getMinutes(),frac=mins+d.getSeconds()/60;
    $$('.ck-hand').forEach(function(h){h.style.transform='rotate('+(frac*6)+'deg)';});
    $$('.clockcard').forEach(function(card){
      var svg=$('.clock',card);if(!svg){return;}
      var blocks=(svg.getAttribute('data-blocks')||'').split(',').map(function(x){return parseInt(x,10);});
      var live=-1;
      blocks.forEach(function(b){if(!isNaN(b)&&mins>=b&&mins<b+3){live=b;}});
      var badge=$('.nowbadge',card);
      if(badge){badge.hidden=(live<0);}
      card.classList.toggle('live',live>=0);
      $$('.ci',card).forEach(function(ci){ci.classList.toggle('now',parseInt(ci.getAttribute('data-min'),10)===live);});
    });
  }
  tick();
  setInterval(tick,30000);
});

function tickDayRule(){
  var now=$('#drNow'),cap=$('#drCap');
  if(!now||!cap){return;}
  var d=new Date(),h=d.getHours(),m=d.getMinutes(),s=d.getSeconds();
  var mins=h*60+m;
  now.style.left=((mins+s/60)/1440*100).toFixed(3)+'%';
  var tariff=(mins<420)?'Ночь':(((mins>=420&&mins<570)||(mins>=720&&mins<840)||(mins>=990&&mins<1200))?'Прайм-тайм':'День / вечер');
  var stName=NAME[sel]||'Максима ФМ';
  var stColor=CV[sel]||colorOf('--st-max');
  var blocks=BLOCKS[sel]||[10,30,50];
  var next=null,addH=0;
  for(var i=0;i<blocks.length;i++){if(blocks[i]>m){next=blocks[i];break;}}
  if(next===null){next=blocks[0];addH=1;}
  var dt=(next-m)*60-s+addH*3600;
  var inBlock=false;
  blocks.forEach(function(b){if(mins>=b&&mins<b+3){inBlock=true;}});
  if(inBlock){
    cap.innerHTML='Сейчас <b>'+pad(h)+':'+pad(m)+':'+pad(s)+'</b> · тариф «'+tariff+'» · блок на <b style="color:'+stColor+'">'+stName+'</b> идёт сейчас, следующий через <b>'+pad(Math.floor(dt/60))+':'+pad(dt%60)+'</b>';
  }else{
    cap.innerHTML='Сейчас <b>'+pad(h)+':'+pad(m)+':'+pad(s)+'</b> · тариф «'+tariff+'» · ближайший блок на <b style="color:'+stColor+'">'+stName+'</b> через <b>'+pad(Math.floor(dt/60))+':'+pad(dt%60)+'</b>';
  }
}
guard(function(){
  tickDayRule();
  setInterval(tickDayRule,1000);
});

guard(function(){
  var svg=$('#mapsvg');if(!svg){return;}
  var paths=$$('.draw',svg);
  function draw(){
    svg.classList.add('drawn');
    paths.forEach(function(p){p.style.strokeDashoffset='0';});
  }
  if(!animOK()||!('IntersectionObserver' in window)){svg.classList.add('drawn');return;}
  svg.classList.add('predraw');
  paths.forEach(function(p){
    var len=0;try{len=p.getTotalLength();}catch(e){}
    if(len>0){p.style.strokeDasharray=len;p.style.strokeDashoffset=len;}
  });
  var done=false;
  var io=new IntersectionObserver(function(en){
    var vis=en[0].isIntersecting;
    svg.classList.toggle('waves-on',vis);
    if(vis&&!done){done=true;setTimeout(draw,380);}
  },{threshold:.2});
  io.observe(svg);
});

guard(function(){
  var ds=$$('details.fold');
  if(!ds.length){return;}
  var mq=null;try{mq=window.matchMedia('(max-width:760px)');}catch(e){}
  function sync(){
    var mob=mq?mq.matches:window.innerWidth<=760;
    ds.forEach(function(d){d.open=!mob;});
    for(var k in cars){cars[k].measure();}
  }
  sync();
  if(mq){
    if(mq.addEventListener){mq.addEventListener('change',sync);}
    else if(mq.addListener){mq.addListener(sync);}
  }
  ds.forEach(function(d){d.addEventListener('toggle',function(){for(var k in cars){cars[k].measure();}});});
});

function menu(v){
  doc.body.classList.toggle('menu',v);
  var b=$('#burger');if(b){b.setAttribute('aria-expanded',v?'true':'false');}
  doc.body.classList.toggle('lock',v);
}
guard(function(){
  var burger=$('#burger'),drawer=$('#drawer');
  if(burger){burger.addEventListener('click',function(){menu(!doc.body.classList.contains('menu'));});}
  $$('#drawer a').forEach(function(a){a.addEventListener('click',function(){menu(false);});});
  doc.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&doc.body.classList.contains('menu')){menu(false);if(burger){burger.focus();}}
    if(e.key==='Tab'&&doc.body.classList.contains('menu')&&drawer){
      var f=$$('a[href],button',drawer).filter(function(x){return x.offsetParent!==null;});
      if(!f.length){return;}
      var first=f[0],last=f[f.length-1];
      if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus();}
    }
  });
  var ticking=false,lastY=window.pageYOffset||0;
  function onScroll(){
    if(ticking){return;}
    ticking=true;
    requestAnimationFrame(function(){
      ticking=false;
      var y=window.pageYOffset||0;
      var h=doc.documentElement.scrollHeight-window.innerHeight;
      var p=$('#prog');if(p){p.style.width=(h>0?Math.min(y/h,1)*100:0)+'%';}
      var nav=$('#nav');if(nav){nav.classList.toggle('stuck',y>8);}
      if(y>lastY+1){tickDir=-1;}
      else if(y<lastY-1){tickDir=1;}
      lastY=y;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();
  if('IntersectionObserver' in window){
    var links=$$('#nlinks a'),ids=[];
    links.forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(h.charAt(0)==='#'&&h.length>1){ids.push(h.slice(1));}
    });
    if(ids.length){
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(!en.isIntersecting){return;}
          activeSec=en.target.id;
          var id='#'+activeSec;
          links.forEach(function(a){a.classList.toggle('act',a.getAttribute('href')===id);});
          paintAccent();
        });
      },{rootMargin:'-45% 0px -50% 0px'});
      ids.forEach(function(id){var s=doc.getElementById(id);if(s){io.observe(s);}});
    }
  }
});

guard(function(){
  var t=0;
  window.addEventListener('resize',function(){
    clearTimeout(t);
    t=setTimeout(function(){
      if(eqList.length){sizeEq();if(!animOK()){drawStatic();}}
      measureTicker();
      for(var k in cars){cars[k].measure();}
      placeNeedle(false);
      moveRail(sel);
    },150);
  });
  window.addEventListener('load',function(){
    measureTicker();
    for(var k in cars){cars[k].measure();}
    moveRail(sel);
  });
});

guard(function(){
  doc.addEventListener('click',function(e){
    var t=e.target.closest('[data-act]');if(!t){return;}
    if(t.getAttribute('data-act')==='top'){window.scrollTo({top:0,behavior:animOK()?'smooth':'auto'});}
  });
});
})();
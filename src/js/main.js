/* ═══════════════════════════════════════════════════
   Mysore Quantum AI Alliance — main.js
═══════════════════════════════════════════════════ */
'use strict';
gsap.registerPlugin(ScrollTrigger);

/* ── Responsive nav ──────────────────────────────────── */
(function(){
  const links  = document.getElementById('desk-links');
  const hamBtn = document.getElementById('hb');
  const navCta = document.getElementById('nav-cta');
  function setNav(){
    const w = window.innerWidth;
    if(links)  links.style.display  = w>=1024 ? 'flex':'none';
    if(hamBtn) hamBtn.style.display = w>=1024 ? 'none':'flex';
    if(navCta) navCta.style.display = w>=640  ? 'inline-flex':'none';
  }
  setNav();
  window.addEventListener('resize',setNav);
})();

/* ═══════════════════════════════════════════════════
   PREMIUM CURSOR — GSAP-driven full morphing
═══════════════════════════════════════════════════ */
(function(){
  const dot   = document.getElementById('cur-dot');
  const ring  = document.getElementById('cur-ring');
  if(!dot||!ring) return;

  // Label inside ring
  const lbl = document.createElement('span');
  lbl.id='cur-label'; ring.appendChild(lbl);

  // Track mouse → dot snaps instantly
  let mx=-200,my=-200,rx=-200,ry=-200;
  window.addEventListener('mousemove',e=>{
    mx=e.clientX; my=e.clientY;
    gsap.set(dot,{x:mx,y:my});
  });

  // Ring lags (magnetic feel)
  gsap.ticker.add(()=>{
    rx+=(mx-rx)*.1; ry+=(my-ry)*.1;
    gsap.set(ring,{x:rx,y:ry});
  });

  // ── State definitions ──
  // Each state directly animates with GSAP for dramatic morphing
  const states = {
    default:{
      dot :{width:7,height:7,borderRadius:'50%',background:'#b5882a',opacity:1,scaleX:1,scaleY:1},
      ring:{width:36,height:36,borderRadius:'50%',borderColor:'rgba(181,136,42,.55)',
            backgroundColor:'rgba(181,136,42,0)',rotation:0},
      lbl :''
    },
    link:{
      dot :{width:5,height:5,borderRadius:'50%',background:'#b5882a',opacity:1,scaleX:1,scaleY:1},
      ring:{width:52,height:52,borderRadius:'50%',borderColor:'rgba(181,136,42,.9)',
            backgroundColor:'rgba(181,136,42,.07)',rotation:0},
      lbl :''
    },
    btn:{
      dot :{width:0,height:0,opacity:0,scaleX:1,scaleY:1},
      ring:{width:70,height:70,borderRadius:'50%',borderColor:'#b5882a',
            backgroundColor:'rgba(181,136,42,.12)',rotation:45},
      lbl :'click'
    },
    card:{
      dot :{width:0,height:0,opacity:0,scaleX:1,scaleY:1},
      ring:{width:80,height:80,borderRadius:'10px',borderColor:'rgba(13,25,41,.45)',
            backgroundColor:'rgba(13,25,41,.06)',rotation:0},
      lbl :'explore'
    },
    text:{
      dot :{width:2,height:22,borderRadius:'2px',background:'#b5882a',opacity:1,scaleX:1,scaleY:1},
      ring:{width:0,height:0,borderRadius:'50%',borderColor:'transparent',
            backgroundColor:'transparent',rotation:0},
      lbl :''
    },
    mail:{
      dot :{width:5,height:5,borderRadius:'50%',background:'#1e3a5c',opacity:1,scaleX:1,scaleY:1},
      ring:{width:64,height:64,borderRadius:'50%',borderColor:'rgba(30,58,92,.7)',
            backgroundColor:'rgba(30,58,92,.08)',rotation:0},
      lbl :'email'
    },
    join:{
      dot :{width:0,height:0,opacity:0,scaleX:1,scaleY:1},
      ring:{width:76,height:76,borderRadius:'50%',borderColor:'#b5882a',
            backgroundColor:'rgba(181,136,42,.15)',rotation:0},
      lbl :'join'
    }
  };

  let current='default';

  function applyState(name){
    if(current===name) return;
    current=name;
    const s=states[name]||states.default;
    const dur=.3; const ease='power3.out';

    gsap.to(dot,{...s.dot,duration:dur,ease});
    gsap.to(ring,{...s.ring,duration:dur,ease});

    if(s.lbl){
      lbl.textContent=s.lbl;
      gsap.to(lbl,{opacity:1,duration:.2});
    } else {
      gsap.to(lbl,{opacity:0,duration:.15,onComplete:()=>{ lbl.textContent=''; }});
    }
  }

  // ── Selector → state mapping ──
  const map=[
    {sel:'[data-cursor="join"],.b-gold',     state:'join'},
    {sel:'[data-cursor="mail"]',             state:'mail'},
    {sel:'.b-dark,button',                   state:'btn'},
    {sel:'.bento-card,.tier-card,.event-placeholder',state:'card'},
    {sel:'a[href],.nl,.member-link,.b-line', state:'link'},
    {sel:'p,li,.manifesto-text',             state:'text'},
  ];

  function detect(el){
    if(!el) return 'default';
    for(const{sel,state} of map){
      if(el.closest && el.closest(sel)) return state;
    }
    return 'default';
  }

  document.addEventListener('mouseover',e=>applyState(detect(e.target)));
  document.addEventListener('mouseout', e=>{
    // Only reset if truly leaving to nothing matching
    if(!e.relatedTarget || detect(e.relatedTarget)==='default') applyState('default');
  });
  document.addEventListener('mouseleave',()=>gsap.to([dot,ring],{opacity:0,duration:.2}));
  document.addEventListener('mouseenter',()=>gsap.to([dot,ring],{opacity:1,duration:.2}));
})();

/* ── Hero canvas — dot grid (dots turn gold near cursor) ── */
(function(){
  const canvas=document.getElementById('hero-canvas');
  if(!canvas) return;
  const ctx=canvas.getContext('2d');
  const mouse={x:-9999,y:-9999};
  const SP=44;

  function resize(){ canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight; }

  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const W=canvas.width,H=canvas.height;
    for(let x=SP;x<W;x+=SP){
      for(let y=SP;y<H;y+=SP){
        const dx=x-mouse.x,dy=y-mouse.y;
        const d=Math.sqrt(dx*dx+dy*dy);
        const push=Math.max(0,1-d/130);
        const ox=x-dx*push*.18, oy=y-dy*push*.18;
        const a=0.1+push*.5;
        const r=1+push*2.2;
        ctx.beginPath(); ctx.arc(ox,oy,r,0,Math.PI*2);
        const g=push>.4?(push-.4)*1.67:0;
        if(g>0){
          ctx.fillStyle=`rgba(181,136,42,${(a*g).toFixed(2)})`;
        } else {
          ctx.fillStyle=`rgba(13,25,41,${a.toFixed(2)})`;
        }
        ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  }

  resize(); window.addEventListener('resize',resize);
  const hero=document.getElementById('hero');
  if(hero){
    hero.addEventListener('mousemove',e=>{ const r=canvas.getBoundingClientRect(); mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top; });
    hero.addEventListener('mouseleave',()=>{ mouse.x=-9999; mouse.y=-9999; });
  }
  draw();
})();

/* ── Section dot-grids — cursor-reactive, per-section variants ── */
(function(){
  function makeDotGrid(canvasId, sectionId, opts){
    const canvas = document.getElementById(canvasId);
    const section = document.getElementById(sectionId);
    if(!canvas || !section) return;
    const ctx = canvas.getContext('2d');
    const mouse = {x:-9999, y:-9999};
    const {
      sp=44, rBase=1, rNear=2.8,
      aBase=0.08, aNear=0.55,
      influence=130, push=0,
      colorFar=[13,25,41], colorNear=[181,136,42]
    } = opts;

    function resize(){
      canvas.width  = section.offsetWidth;
      canvas.height = section.offsetHeight;
    }

    function draw(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const W=canvas.width, H=canvas.height;
      for(let x=sp; x<W; x+=sp){
        for(let y=sp; y<H; y+=sp){
          const dx=x-mouse.x, dy=y-mouse.y;
          const d=Math.sqrt(dx*dx+dy*dy);
          const t=Math.max(0, 1-d/influence);
          const ox = push ? x-dx*t*push : x;
          const oy = push ? y-dy*t*push : y;
          const r = rBase + t*(rNear-rBase);
          const a = aBase + t*(aNear-aBase);
          const cr = Math.round(colorFar[0]+t*(colorNear[0]-colorFar[0]));
          const cg = Math.round(colorFar[1]+t*(colorNear[1]-colorFar[1]));
          const cb = Math.round(colorFar[2]+t*(colorNear[2]-colorFar[2]));
          ctx.beginPath();
          ctx.arc(ox,oy,r,0,Math.PI*2);
          ctx.fillStyle=`rgba(${cr},${cg},${cb},${a.toFixed(2)})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    section.addEventListener('mousemove', e=>{
      const rect=canvas.getBoundingClientRect();
      mouse.x=e.clientX-rect.left; mouse.y=e.clientY-rect.top;
    });
    section.addEventListener('mouseleave', ()=>{ mouse.x=-9999; mouse.y=-9999; });
    draw();
  }

  // About — dark bg · white base → gold near cursor · no push
  makeDotGrid('about-canvas','about',{
    sp:42, rBase:1, rNear:2.6, aBase:0.06, aNear:0.48,
    influence:145, push:0,
    colorFar:[255,255,255], colorNear:[181,136,42]
  });

  // Pillars — light bg · dark base → teal near cursor · gentle push
  makeDotGrid('pillars-canvas','pillars',{
    sp:50, rBase:1, rNear:2.5, aBase:0.09, aNear:0.42,
    influence:130, push:0.12,
    colorFar:[13,25,41], colorNear:[20,190,170]
  });

  // Team — dark bg · blue-white base → cyan near cursor · stronger push
  makeDotGrid('team-canvas','members',{
    sp:38, rBase:1, rNear:2.4, aBase:0.06, aNear:0.46,
    influence:125, push:0.16,
    colorFar:[180,200,230], colorNear:[60,210,200]
  });

  // Events — light bg · dark base → gold near cursor · no push
  makeDotGrid('events-canvas','events',{
    sp:48, rBase:1, rNear:2.8, aBase:0.07, aNear:0.38,
    influence:135, push:0,
    colorFar:[13,25,41], colorNear:[181,136,42]
  });

  // Get Involved — dark bg · gold-tinted base → bright gold near cursor · gentle push
  makeDotGrid('gi-canvas','get-involved',{
    sp:44, rBase:1, rNear:2.6, aBase:0.05, aNear:0.44,
    influence:148, push:0.1,
    colorFar:[181,136,42], colorNear:[230,185,75]
  });
})();

/* ── Navbar scroll ─────────────────────────────────────── */
(function(){
  const nav=document.getElementById('nav');
  if(!nav) return;
  const fn=()=>nav.classList.toggle('on',window.scrollY>30);
  window.addEventListener('scroll',fn,{passive:true}); fn();
})();

/* ── Active nav link ───────────────────────────────────── */
(function(){
  const links=document.querySelectorAll('#desk-links .nl');
  const ids=['about','pillars','members','events','get-involved'];
  const sections=ids.map(id=>document.getElementById(id)).filter(Boolean);
  const io=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        links.forEach(l=>l.classList.remove('active'));
        const a=document.querySelector(`#desk-links a[href="#${e.target.id}"]`);
        if(a) a.classList.add('active');
      }
    });
  },{threshold:.4});
  sections.forEach(s=>io.observe(s));
})();

/* ── Hamburger ─────────────────────────────────────────── */
(function(){
  const btn=document.getElementById('hb');
  const menu=document.getElementById('mob-menu');
  if(!btn||!menu) return;
  btn.addEventListener('click',()=>{ btn.classList.toggle('open'); menu.classList.toggle('open'); });
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{ btn.classList.remove('open'); menu.classList.remove('open'); }));
})();

/* ── Hero entrance ─────────────────────────────────────── */
(function(){
  const tl=gsap.timeline({delay:.1});
  tl.to('#h-top',  {opacity:1,duration:.5,ease:'power2.out'})
    .to(['#hw1','#hw2','#hw3'],{y:0,duration:1,ease:'power4.out',stagger:.1},'-=.2')
    .to('#h-rule',  {opacity:1,scaleX:1,transformOrigin:'left center',duration:.65,ease:'power3.out'},'-=.5')
    .to('#h-bar',   {opacity:1,duration:.6,ease:'power3.out'},'-=.4')
    .to('#h-atom',  {opacity:1,duration:1,ease:'power2.out'},'-=.7')
    .to('#h-scroll',{opacity:1,duration:.5,ease:'power2.out'},'-=.3');
})();

/* ── Scroll reveals ────────────────────────────────────── */
(function(){
  const cfg={start:'top 84%',toggleActions:'play none none none'};
  gsap.utils.toArray('.g-up')   .forEach(el=>gsap.to(el,{opacity:1,y:0,duration:.85,ease:'power3.out',scrollTrigger:{trigger:el,...cfg}}));
  gsap.utils.toArray('.g-left') .forEach(el=>gsap.to(el,{opacity:1,x:0,duration:.9, ease:'power3.out',scrollTrigger:{trigger:el,...cfg}}));
  gsap.utils.toArray('.g-right').forEach(el=>gsap.to(el,{opacity:1,x:0,duration:.9, ease:'power3.out',scrollTrigger:{trigger:el,...cfg}}));
  gsap.utils.toArray('.g-in')   .forEach(el=>gsap.to(el,{opacity:1,duration:.7,     ease:'power2.out',scrollTrigger:{trigger:el,...cfg}}));
  document.querySelectorAll('section').forEach(sec=>{
    const kids=sec.querySelectorAll('.g-s');
    if(!kids.length) return;
    gsap.to(kids,{opacity:1,y:0,duration:.7,ease:'power3.out',stagger:.1,scrollTrigger:{trigger:sec,start:'top 78%',toggleActions:'play none none none'}});
  });
})();

/* ── Bento / tier 3D tilt ─────────────────────────────── */
(function(){
  document.querySelectorAll('.bento-card,.tier-card').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      const dx=(e.clientX-r.left-r.width/2)/(r.width/2);
      const dy=(e.clientY-r.top-r.height/2)/(r.height/2);
      gsap.to(card,{rotateX:dy*-2.5,rotateY:dx*2.5,transformPerspective:1000,duration:.3,ease:'power2.out',overwrite:'auto'});
    });
    card.addEventListener('mouseleave',()=>gsap.to(card,{rotateX:0,rotateY:0,duration:.8,ease:'elastic.out(1,.6)',overwrite:'auto'}));
  });
})();

/* ═══════════════════════════════════════════════════
   QUANTUM VISUAL — scroll + hover + click interactions
═══════════════════════════════════════════════════ */
(function(){
  const panel  = document.querySelector('.hero-right');
  const stage  = document.querySelector('.qvis-stage');
  const nucleus= document.querySelector('.qvis-nucleus-core');
  const glow   = document.querySelector('.qvis-nucleus-glow');
  const blobC  = document.querySelector('.qvis-blob--cyan');
  const blobP  = document.querySelector('.qvis-blob--purple');
  const orbits = document.querySelectorAll('.qvis-orbit');
  const rings  = document.querySelectorAll('.qvis-ring');
  const nodes  = document.querySelectorAll('.qvis-node');
  if(!panel||!stage) return;

  /* ── 1. Scroll: tilt the stage in 3D as page scrolls ── */
  gsap.to(stage,{
    rotateX:12, y:'-8%', ease:'none',
    scrollTrigger:{
      trigger:'#hero', start:'top top', end:'bottom top', scrub:1.5
    }
  });

  /* ── 2. Mouse move: 3D tilt + blob tracking ── */
  panel.addEventListener('mousemove', e=>{
    const r   = panel.getBoundingClientRect();
    const cx  = r.left + r.width  / 2;
    const cy  = r.top  + r.height / 2;
    const dx  = (e.clientX - cx) / (r.width  / 2);  // -1 → 1
    const dy  = (e.clientY - cy) / (r.height / 2);  // -1 → 1

    // Stage tilt
    gsap.to(stage,{
      rotateY: dx * 14,
      rotateX: dy * -10,
      transformPerspective: 900,
      duration:.5, ease:'power2.out', overwrite:'auto'
    });

    // Nucleus brightens toward cursor
    const dist = Math.sqrt(dx*dx + dy*dy);
    const prox = Math.max(0, 1 - dist);
    gsap.to(nucleus,{
      boxShadow:`0 0 ${14+prox*28}px #00C8FF,
                 0 0 ${28+prox*56}px rgba(0,200,255,${.5+prox*.5}),
                 0 0 ${56+prox*80}px rgba(0,200,255,${.2+prox*.3})`,
      scale: 1 + prox*.25,
      duration:.4, ease:'power2.out', overwrite:'auto'
    });

    // Blobs drift toward cursor
    gsap.to(blobC,{
      x: dx * 22, y: dy * 16,
      duration:.8, ease:'power2.out', overwrite:'auto'
    });
    gsap.to(blobP,{
      x: dx * -18, y: dy * -14,
      duration:.8, ease:'power2.out', overwrite:'auto'
    });

    // Rings subtly scale with cursor distance
    rings.forEach((ring,i)=>{
      gsap.to(ring,{
        scale: 1 + prox * (.04 - i*.01),
        duration:.5, ease:'power2.out', overwrite:'auto'
      });
    });

    // Nodes closest to cursor brighten
    nodes.forEach(nd=>{
      const nr  = nd.getBoundingClientRect();
      const ndx = e.clientX - (nr.left + nr.width/2);
      const ndy = e.clientY - (nr.top  + nr.height/2);
      const nd_dist = Math.sqrt(ndx*ndx + ndy*ndy);
      const close   = Math.max(0, 1 - nd_dist/160);
      gsap.to(nd,{
        scale: 1 + close*1.5,
        opacity: .4 + close*.6,
        duration:.35, ease:'power2.out', overwrite:'auto'
      });
    });
  });

  /* Reset on mouse leave */
  panel.addEventListener('mouseleave',()=>{
    gsap.to(stage,{
      rotateY:0, rotateX:0,
      duration:1, ease:'elastic.out(1,.5)', overwrite:'auto'
    });
    gsap.to(nucleus,{
      boxShadow:'0 0 0 4px rgba(0,200,255,.2),0 0 20px rgba(0,200,255,.8),0 0 40px rgba(0,200,255,.4)',
      scale:1, duration:.8, ease:'power3.out', overwrite:'auto'
    });
    gsap.to([blobC,blobP],{x:0,y:0,duration:1,ease:'power3.out',overwrite:'auto'});
    gsap.to(rings,{scale:1,duration:.8,ease:'power3.out',overwrite:'auto'});
    gsap.to(nodes,{scale:1,opacity:1,duration:.5,ease:'power2.out',overwrite:'auto'});
  });

  /* ── 3. Click: shockwave burst from nucleus ── */
  panel.addEventListener('click', e=>{
    // Create a temporary ripple ring
    for(let i=0;i<3;i++){
      const ripple = document.createElement('div');
      ripple.style.cssText=`
        position:absolute;top:50%;left:50%;
        width:20px;height:20px;
        border-radius:50%;
        border:2px solid ${i===1?'#7B2FFF':'#00C8FF'};
        transform:translate(-50%,-50%) scale(1);
        pointer-events:none;z-index:10;opacity:.9;
      `;
      stage.appendChild(ripple);
      gsap.to(ripple,{
        scale: 6 + i*4,
        opacity:0,
        duration: .9 + i*.25,
        delay: i*.12,
        ease:'power2.out',
        onComplete:()=>ripple.remove()
      });
    }

    // Nucleus flash
    gsap.timeline()
      .to(nucleus,{scale:1.8,duration:.12,ease:'power4.out'})
      .to(nucleus,{scale:1,duration:.6,ease:'elastic.out(1,.4)'});

    // Glow flash
    gsap.timeline()
      .to(glow,{scale:3,opacity:1,duration:.15,ease:'power4.out'})
      .to(glow,{scale:1,opacity:.85,duration:.7,ease:'power3.out'});

    // Spin orbits faster briefly
    orbits.forEach((orb,i)=>{
      const speeds=['2s','3.5s','5s'];
      orb.style.animationDuration='.8s';
      setTimeout(()=>{
        orb.style.animationDuration = speeds[i]||'5s';
      },600);
    });
  });
})();

/* ── Member hover ─────────────────────────────────────── */
(function(){
  document.querySelectorAll('.member-row').forEach(row=>{
    const num=row.querySelector('.member-num');
    const link=row.querySelector('.member-link');
    row.addEventListener('mouseenter',()=>{
      if(num)  gsap.to(num, {color:'#b5882a',duration:.2});
      if(link) gsap.to(link,{opacity:1,x:0,duration:.25});
    });
    row.addEventListener('mouseleave',()=>{
      if(num)  gsap.to(num, {color:'#ede9e1',duration:.2});
      if(link) gsap.to(link,{opacity:0,duration:.2});
    });
  });
})();

/* ═══════════════════════════════════════════════════
   PILLAR CANVAS ANIMATIONS
═══════════════════════════════════════════════════ */
(function(){
  const section = document.getElementById('pillars');
  if(!section) return;

  /* ── helpers ── */
  function resize(c){ c.width=c.offsetWidth; c.height=c.offsetHeight; }

  /* ═══════════════════════════════════
     PC1 — Wave Function / Superposition  (cyan)
  ═══════════════════════════════════ */
  function makePC1(canvas){
    const ctx = canvas.getContext('2d');
    let t=0, hovered=false, collapseP=0, collapseX=0.5;
    const card = canvas.closest('.pillar-card');
    card.addEventListener('mouseenter',()=>{ hovered=true; collapseX=.25+Math.random()*.5; });
    card.addEventListener('mouseleave',()=>{ hovered=false; });

    return function draw(){
      resize(canvas);
      const W=canvas.width, H=canvas.height, cy=H*.5;
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle='#07101e'; ctx.fillRect(0,0,W,H);

      collapseP = hovered ? Math.min(1,collapseP+.05) : Math.max(0,collapseP-.03);

      const amp  = H*.27;
      const cxPx = collapseX*W;

      /* filled probability cloud */
      ctx.beginPath(); ctx.moveTo(0,cy);
      for(let x=0;x<=W;x++){
        const w = (Math.sin((x/W)*Math.PI*5-t*1.3)+Math.sin((x/W)*Math.PI*8-t*.9)*.55)/1.55;
        const env = (1-collapseP) + collapseP*Math.exp(-Math.pow(x-cxPx,2)/(W*W*.004));
        ctx.lineTo(x, cy - amp*w*env);
      }
      ctx.lineTo(W,cy); ctx.closePath();
      const g=ctx.createLinearGradient(0,cy-amp,0,cy+amp);
      g.addColorStop(0,`rgba(0,200,255,${.1-.07*collapseP})`);
      g.addColorStop(1,'rgba(0,200,255,0)');
      ctx.fillStyle=g; ctx.fill();

      /* |0⟩ wave — cyan */
      ctx.beginPath();
      for(let x=0;x<=W;x++){
        const ph=(x/W)*Math.PI*5-t*1.3;
        const env=(1-collapseP)+collapseP*Math.exp(-Math.pow(x-cxPx,2)/(W*W*.004));
        const y=cy-amp*Math.sin(ph)*env;
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
      }
      ctx.strokeStyle=`rgba(0,200,255,${.7-.3*collapseP})`; ctx.lineWidth=1.6; ctx.stroke();

      /* |1⟩ wave — purple */
      ctx.beginPath();
      for(let x=0;x<=W;x++){
        const ph=(x/W)*Math.PI*8-t*.9+Math.PI*.6;
        const env=(1-collapseP)+collapseP*Math.exp(-Math.pow(x-cxPx,2)/(W*W*.004))*.5;
        const y=cy-amp*.5*Math.sin(ph)*env*(1-collapseP*.8);
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
      }
      ctx.strokeStyle=`rgba(123,47,255,${.55-.3*collapseP})`; ctx.lineWidth=1; ctx.stroke();

      /* collapse dot */
      if(collapseP>.05){
        const gd=ctx.createRadialGradient(cxPx,cy,0,cxPx,cy,32*collapseP);
        gd.addColorStop(0,`rgba(0,200,255,${collapseP*.35})`);
        gd.addColorStop(1,'rgba(0,200,255,0)');
        ctx.fillStyle=gd; ctx.beginPath(); ctx.arc(cxPx,cy,32*collapseP,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cxPx,cy,4*collapseP,0,Math.PI*2);
        ctx.fillStyle=`rgba(0,200,255,${collapseP})`; ctx.fill();
      }

      /* baseline */
      ctx.strokeStyle='rgba(0,200,255,.06)'; ctx.lineWidth=1;
      ctx.setLineDash([4,8]); ctx.beginPath(); ctx.moveTo(0,cy); ctx.lineTo(W,cy); ctx.stroke();
      ctx.setLineDash([]);
      t+=.018;
    };
  }

  /* ═══════════════════════════════════
     PC2 — Quantum Circuit              (purple)
  ═══════════════════════════════════ */
  function makePC2(canvas){
    const ctx=canvas.getContext('2d');
    let t=0, hovered=false, sigX=0;
    const card=canvas.closest('.pillar-card');
    card.addEventListener('mouseenter',()=>{ hovered=true; });
    card.addEventListener('mouseleave',()=>{ hovered=false; });

    const GATES=[
      {qi:0,xn:.16,type:'H'},  {qi:1,xn:.16,type:'H'},
      {qi:0,xn:.34,type:'C',ti:1},{qi:1,xn:.34,type:'T'},
      {qi:2,xn:.34,type:'H'},
      {qi:0,xn:.53,type:'Rz'}, {qi:1,xn:.53,type:'X'},
      {qi:0,xn:.72,type:'Rz'}, {qi:1,xn:.72,type:'C',ti:2},{qi:2,xn:.72,type:'T'},
      {qi:2,xn:.88,type:'M'},
    ];

    return function draw(){
      resize(canvas);
      const W=canvas.width, H=canvas.height;
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle='#080514'; ctx.fillRect(0,0,W,H);

      const QYs=[H*.28,H*.5,H*.72];
      const sx=W*.08, ex=W*.94, gs=Math.min(W*.045,17);

      /* qubit wires */
      QYs.forEach((y,i)=>{
        const gr=ctx.createLinearGradient(sx,0,ex,0);
        gr.addColorStop(0,'rgba(123,47,255,.6)');
        gr.addColorStop(Math.max(0,sigX-.02),'rgba(123,47,255,.55)');
        gr.addColorStop(sigX,'rgba(200,160,255,.95)');
        gr.addColorStop(Math.min(1,sigX+.08),'rgba(123,47,255,.3)');
        gr.addColorStop(1,'rgba(123,47,255,.12)');
        ctx.beginPath(); ctx.moveTo(sx,y); ctx.lineTo(ex,y);
        ctx.strokeStyle=gr; ctx.lineWidth=1; ctx.stroke();

        /* label */
        ctx.font=`${Math.round(gs*.62)}px monospace`;
        ctx.fillStyle='rgba(160,120,255,.55)';
        ctx.textAlign='left'; ctx.textBaseline='middle';
        ctx.fillText(`|ψ${i}⟩`,3,y);
      });

      /* gates */
      GATES.forEach(g=>{
        const gx=sx+g.xn*(ex-sx), gy=QYs[g.qi];
        const glow=Math.max(0,1-Math.abs(sigX-g.xn)*9);

        const drawBox=(label,fill,stroke)=>{
          if(glow>.05){
            const rg=ctx.createRadialGradient(gx,gy,0,gx,gy,gs*2.5);
            rg.addColorStop(0,`rgba(123,47,255,${glow*.45})`);
            rg.addColorStop(1,'rgba(123,47,255,0)');
            ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(gx,gy,gs*2.5,0,Math.PI*2); ctx.fill();
          }
          ctx.fillStyle=fill; ctx.strokeStyle=stroke; ctx.lineWidth=1;
          ctx.beginPath(); ctx.rect(gx-gs/2,gy-gs/2,gs,gs); ctx.fill(); ctx.stroke();
          ctx.fillStyle='rgba(255,255,255,.9)';
          ctx.font=`bold ${Math.round(gs*.56)}px sans-serif`;
          ctx.textAlign='center'; ctx.textBaseline='middle';
          ctx.fillText(label,gx,gy);
        };

        if(g.type==='H') drawBox('H',`rgba(90,40,180,${.65+glow*.3})`,`rgba(170,130,255,${.6+glow*.4})`);
        else if(g.type==='X') drawBox('X',`rgba(70,30,160,${.55+glow*.3})`,`rgba(150,110,255,.7)`);
        else if(g.type==='Rz'){
          ctx.fillStyle=`rgba(50,20,120,${.5+glow*.3})`; ctx.strokeStyle='rgba(140,100,255,.6)'; ctx.lineWidth=1;
          ctx.beginPath(); ctx.rect(gx-gs/2,gy-gs/2,gs,gs); ctx.fill(); ctx.stroke();
          ctx.fillStyle='rgba(200,170,255,.85)';
          ctx.font=`${Math.round(gs*.48)}px monospace`;
          ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('Rz',gx,gy);
        }
        else if(g.type==='C'){
          const ty=QYs[g.ti];
          ctx.beginPath(); ctx.moveTo(gx,gy); ctx.lineTo(gx,ty);
          ctx.strokeStyle=`rgba(123,47,255,${.5+glow*.4})`; ctx.lineWidth=1; ctx.stroke();
          ctx.beginPath(); ctx.arc(gx,gy,gs*.3,0,Math.PI*2);
          ctx.fillStyle=`rgba(155,100,255,${.85+glow*.15})`; ctx.fill();
        }
        else if(g.type==='T'){
          ctx.beginPath(); ctx.arc(gx,gy,gs*.52,0,Math.PI*2);
          ctx.strokeStyle=`rgba(123,47,255,${.7+glow*.3})`; ctx.lineWidth=1; ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(gx-gs*.5,gy); ctx.lineTo(gx+gs*.5,gy);
          ctx.moveTo(gx,gy-gs*.5); ctx.lineTo(gx,gy+gs*.5);
          ctx.stroke();
        }
        else if(g.type==='M'){
          ctx.fillStyle=`rgba(40,15,100,${.6+glow*.3})`; ctx.strokeStyle='rgba(130,90,230,.6)'; ctx.lineWidth=1;
          ctx.beginPath(); ctx.rect(gx-gs/2,gy-gs/2,gs,gs); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(gx,gy+gs*.08,gs*.36,Math.PI,0);
          ctx.strokeStyle='rgba(200,180,255,.8)'; ctx.lineWidth=.9; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(gx,gy+gs*.08); ctx.lineTo(gx+gs*.28,gy-gs*.28);
          ctx.stroke();
        }
      });

      ctx.textAlign='left'; ctx.textBaseline='alphabetic';

      /* traveling signal */
      const spx=sx+sigX*(ex-sx);
      QYs.forEach(y=>{
        const sg=ctx.createRadialGradient(spx,y,0,spx,y,18);
        sg.addColorStop(0,'rgba(200,160,255,.9)'); sg.addColorStop(1,'rgba(123,47,255,0)');
        ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(spx,y,18,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(spx,y,4,0,Math.PI*2); ctx.fillStyle='#b890ff'; ctx.fill();
      });

      sigX=(sigX+(hovered?.007:.0032))%1;
      t+=.018;
    };
  }

  /* ═══════════════════════════════════
     PC3 — Bloch Sphere                 (teal)
  ═══════════════════════════════════ */
  function makePC3(canvas){
    const ctx=canvas.getContext('2d');
    let t=0, hovered=false;
    const card=canvas.closest('.pillar-card');
    card.addEventListener('mouseenter',()=>{ hovered=true; });
    card.addEventListener('mouseleave',()=>{ hovered=false; });

    return function draw(){
      resize(canvas);
      const W=canvas.width, H=canvas.height;
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle='#060e12'; ctx.fillRect(0,0,W,H);

      const cx=W*.5, cy=H*.5, R=Math.min(W,H)*.34;
      const speed=hovered?.028:.013;
      const phi=t*speed*60;
      const theta=.8+Math.sin(t*.4)*.3;

      const vx=Math.sin(theta)*Math.cos(phi);
      const vy=Math.sin(theta)*Math.sin(phi);
      const vz=Math.cos(theta);

      /* 2-D projection */
      const px=cx+vx*R-vy*R*.38;
      const py=cy-vz*R+vy*R*.18;

      /* sphere outline */
      ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2);
      ctx.strokeStyle='rgba(0,229,204,.18)'; ctx.lineWidth=1; ctx.stroke();

      /* subtle sphere gradient fill */
      const sg=ctx.createRadialGradient(cx-R*.25,cy-R*.25,0,cx,cy,R);
      sg.addColorStop(0,'rgba(0,229,204,.04)'); sg.addColorStop(1,'rgba(0,229,204,0)');
      ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fill();

      /* equator */
      ctx.beginPath(); ctx.ellipse(cx,cy,R,R*.28,0,0,Math.PI*2);
      ctx.strokeStyle='rgba(0,229,204,.1)'; ctx.lineWidth=1;
      ctx.setLineDash([3,6]); ctx.stroke(); ctx.setLineDash([]);

      /* rotating meridian */
      const mRx=R*Math.abs(Math.cos(phi));
      ctx.beginPath(); ctx.ellipse(cx,cy,mRx,R,0,0,Math.PI*2);
      ctx.strokeStyle='rgba(0,229,204,.07)'; ctx.lineWidth=1;
      ctx.setLineDash([2,7]); ctx.stroke(); ctx.setLineDash([]);

      /* axes */
      [[cx,cy-R*1.15,cx,cy+R*1.15],[cx-R*1.1,cy,cx+R*1.1,cy]].forEach(([x1,y1,x2,y2])=>{
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
        ctx.strokeStyle='rgba(255,255,255,.07)'; ctx.lineWidth=1; ctx.stroke();
      });

      /* poles */
      [[cx,cy-R,'rgba(0,229,204,.9)','|0⟩',-12],
       [cx,cy+R,'rgba(0,229,204,.35)','|1⟩',16]].forEach(([x,y,c,lbl,dy])=>{
        ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fillStyle=c; ctx.fill();
        ctx.font='11px monospace'; ctx.fillStyle=c;
        ctx.textAlign='center'; ctx.fillText(lbl,x,y+dy);
      });

      /* Bloch vector glow */
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,py);
      ctx.strokeStyle='rgba(0,229,204,.28)'; ctx.lineWidth=4; ctx.stroke();

      /* Bloch vector line */
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,py);
      ctx.strokeStyle='#00E5CC'; ctx.lineWidth=1.6; ctx.stroke();

      /* arrowhead */
      const ang=Math.atan2(py-cy,px-cx);
      ctx.beginPath();
      ctx.moveTo(px,py);
      ctx.lineTo(px-9*Math.cos(ang-.4),py-9*Math.sin(ang-.4));
      ctx.moveTo(px,py);
      ctx.lineTo(px-9*Math.cos(ang+.4),py-9*Math.sin(ang+.4));
      ctx.strokeStyle='#00E5CC'; ctx.lineWidth=1.6; ctx.stroke();

      /* tip glow */
      const tg=ctx.createRadialGradient(px,py,0,px,py,22);
      tg.addColorStop(0,'rgba(0,229,204,.5)'); tg.addColorStop(1,'rgba(0,229,204,0)');
      ctx.fillStyle=tg; ctx.beginPath(); ctx.arc(px,py,22,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(px,py,4,0,Math.PI*2); ctx.fillStyle='#00E5CC'; ctx.fill();

      /* projection dashed */
      const eqPx=cx+vx*R-vy*R*.38, eqPy=cy+vy*R*.18;
      ctx.beginPath(); ctx.moveTo(eqPx,eqPy); ctx.lineTo(px,py);
      ctx.strokeStyle='rgba(0,229,204,.09)'; ctx.lineWidth=1;
      ctx.setLineDash([2,5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.textAlign='left';
      t+=.016;
    };
  }

  /* ═══════════════════════════════════
     PC4 — Industry Network             (gold)
  ═══════════════════════════════════ */
  function makePC4(canvas){
    const ctx=canvas.getContext('2d');
    let t=0, hovered=false;
    const card=canvas.closest('.pillar-card');
    card.addEventListener('mouseenter',()=>{ hovered=true; });
    card.addEventListener('mouseleave',()=>{ hovered=false; });

    const LABELS=['Finance','Healthcare','Energy','Defence','Pharma','Logistics'];
    const COLS=['rgba(201,160,64,','rgba(0,200,255,','rgba(0,229,204,','rgba(255,110,110,','rgba(180,110,255,','rgba(100,200,255,'];

    let nodes=[], edges=[], sigs=[];

    function build(W,H){
      const cx=W*.5, cy=H*.5, R=Math.min(W,H)*.34;
      nodes=[{x:cx,y:cy,label:'Quantum',r:9,col:'rgba(201,160,64,',primary:true}];
      for(let i=0;i<6;i++){
        const a=(i/6)*Math.PI*2-Math.PI/2;
        nodes.push({x:cx+R*Math.cos(a),y:cy+R*Math.sin(a),label:LABELS[i],r:5.5,col:COLS[i],primary:false});
      }
      edges=[];
      for(let i=1;i<7;i++) edges.push({f:0,t:i});
      for(let i=1;i<7;i++) edges.push({f:i,t:i===6?1:i+1});
      edges.push({f:1,t:4},{f:2,t:5},{f:3,t:6});
      sigs=edges.map((_,i)=>({ei:i,p:Math.random(),sp:.003+Math.random()*.004}));
    }

    return function draw(){
      resize(canvas);
      const W=canvas.width, H=canvas.height;
      if(!nodes.length) build(W,H);
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle='#0b0900'; ctx.fillRect(0,0,W,H);

      const sm=hovered?2.5:1;

      /* edges */
      edges.forEach(e=>{
        const a=nodes[e.f], b=nodes[e.t];
        const gr=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
        gr.addColorStop(0,'rgba(201,160,64,.06)');
        gr.addColorStop(.5,'rgba(201,160,64,.14)');
        gr.addColorStop(1,'rgba(201,160,64,.06)');
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
        ctx.strokeStyle=gr; ctx.lineWidth=1; ctx.stroke();
      });

      /* signals */
      sigs.forEach(s=>{
        const e=edges[s.ei], a=nodes[e.f], b=nodes[e.t];
        const sx=a.x+(b.x-a.x)*s.p, sy=a.y+(b.y-a.y)*s.p;
        const sg=ctx.createRadialGradient(sx,sy,0,sx,sy,13);
        sg.addColorStop(0,'rgba(225,185,80,.9)'); sg.addColorStop(1,'rgba(201,160,64,0)');
        ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(sx,sy,13,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx,sy,2.5,0,Math.PI*2); ctx.fillStyle='#E5C060'; ctx.fill();
        s.p=(s.p+s.sp*sm)%1;
      });

      /* nodes */
      nodes.forEach((nd,ni)=>{
        const pulse=.7+Math.sin(t*2+ni*.85)*.3;
        const gr=ctx.createRadialGradient(nd.x,nd.y,0,nd.x,nd.y,nd.r*3.5);
        gr.addColorStop(0,nd.col+(nd.primary?.45:.25)*pulse+')');
        gr.addColorStop(1,nd.col+'0)');
        ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(nd.x,nd.y,nd.r*3.5,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(nd.x,nd.y,nd.r,0,Math.PI*2);
        ctx.fillStyle=nd.primary?'#C9A040':nd.col+(.6+pulse*.35)+')'; ctx.fill();
        ctx.font=`${nd.primary?9:7.5}px monospace`;
        ctx.fillStyle=`rgba(255,255,255,${nd.primary?.9:.45})`;
        ctx.textAlign='center';
        const ly=nd.y>(H*.55)?nd.y+nd.r+11:nd.y-nd.r-4;
        ctx.fillText(nd.label,nd.x,ly);
      });
      ctx.textAlign='left';
      t+=.016;
    };
  }

  /* ── unified RAF loop, started by IntersectionObserver ── */
  let rafId=null;
  const draws=[];

  [['pc1',makePC1],['pc2',makePC2],['pc3',makePC3],['pc4',makePC4]].forEach(([id,factory])=>{
    const c=document.getElementById(id);
    if(c) draws.push(factory(c));
  });

  function tick(){ draws.forEach(fn=>fn()); rafId=requestAnimationFrame(tick); }

  const io=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){ if(!rafId) tick(); }
    else { cancelAnimationFrame(rafId); rafId=null; }
  },{threshold:.05});
  io.observe(section);

  window.addEventListener('resize',()=>{
    draws.forEach((_,i)=>{
      const ids=['pc1','pc2','pc3','pc4'];
      const c=document.getElementById(ids[i]);
      if(c){ c.width=c.offsetWidth; c.height=c.offsetHeight; }
    });
  });
})();

/* ── Smooth anchor scroll ─────────────────────────────── */
(function(){
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const t=document.querySelector(a.getAttribute('href'));
      if(!t) return; e.preventDefault();
      window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-56,behavior:'smooth'});
    });
  });
})();

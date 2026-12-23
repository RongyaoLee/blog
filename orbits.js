// 3D line portraits. Each article gets one stable parametric surface.
(() => {
  'use strict';
  const {sin, cos, PI, hypot} = Math;
  const tau = 2 * PI;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const items = [...document.querySelectorAll('canvas[data-orbit]')];
  if (!items.length) return;
  function shape(kind, a, b, seed) {
    const f = seed % 5;
    if (kind === 0 || kind === 4) {
      // A tube around a torus knot, with a local frame from its tangent.
      const q = kind===0 ? 3 : 5;
      const r = 1 + .405*cos(q*a), u=2*a;
      const x = r*cos(u), y=r*sin(u), z=.56*sin(q*a);
      const dr=-q*.405*sin(q*a);
      const dx=dr*cos(u)-2*y, dy=dr*sin(u)+2*x, dz=.56*q*cos(q*a);
      const s=hypot(dx,dy), l=hypot(s,dz);
      const v=kind===0 ? .33 : .215;
      const t=v*cos(b), h=v*sin(b);
      return [x-t*dy/s-h*dz*dx/(s*l),y+t*dx/s-h*dz*dy/(s*l),z+h*s/l];
    }
    if (kind === 1) {
      // A fluted torus with a helically rotating elliptical cross section.
      const w=4*a, r=1+.19*cos(8*a);
      const x=.55*cos(b), y=.225*sin(b);
      const d=r+x*cos(w)-y*sin(w);
      return [d*cos(a),d*sin(a),.29*sin(8*a)+x*sin(w)+y*cos(w)];
    }
    if (kind === 2) {
      const d=1+.40*cos(b)+.17*cos(6*a+b);
      return [d*cos(a),d*sin(a),.43*sin(b)+.38*sin(3*a)];
    }
    const k=3+f, t=k*a/2;
    const r=1+.58*cos(b)*cos(t)-.18*sin(b)*sin(t);
    return [r*cos(a),r*sin(a),.58*cos(b)*sin(t)+.18*sin(b)*cos(t)];
  }
  const portraits = items.map(canvas=>{
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    const kind=Number(canvas.dataset.orbit);
    const seed=Number(canvas.dataset.seed);
    const mini=canvas.hasAttribute('data-small');
    const n=mini?54:(kind===0?168:152), m=mini?18:40;
    const loops=[];
    let radius=0;
    for(let i=0;i<n;i++) {
      const a=i*tau/n;
      const points=[];
      for(let j=0;j<m;j++) {
        const p=shape(kind,a,j*tau/m,seed);
        radius=Math.max(radius,hypot(...p));
        points.push(p);
      }
      loops.push({points,z:0,coords:new Float32Array(2*m)});
    }
    const colors=[['#173ab5','#516fff'],['#7042b9','#be78da'],['#087d7a','#40b3ad'],['#b45028','#e89a48'],['#3c4f99','#69a0d8']][kind];
    const hex=value=>[1,3,5].map(i=>parseInt(value.slice(i,i+2),16));
    const start=hex(colors[0]),end=hex(colors[1]);
    const palette=Array.from({length:64},(_,i)=>{
      const r=i/63;
      return 'rgba('+start.map((c,k)=>Math.round(c*r+end[k]*(1-r))).join(',')+','+(.26+.67*r)+')';
    });
    function render(t) {
      const width=canvas.clientWidth, height=canvas.clientHeight;
      if(!width||!height)return;
      const dpr=Math.min(3,Math.max(1.5,devicePixelRatio||1));
      const W=Math.round(width*dpr),H=Math.round(height*dpr);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,W,H);
      ctx.setTransform(dpr,0,0,dpr,W/2,H/2);
      const scale=.421*Math.min(width,height)/radius;
      const phase=seed%97*.061;
      const pitch=.41+.35*sin(t*.52+phase), yaw=.34*cos(t*.41+phase), roll=(kind%2?-.22:.19)*t+phase;
      const ca=cos(pitch),sa=sin(pitch),cb=cos(yaw),sb=sin(yaw),cc=cos(roll),sc=sin(roll);
      for(const line of loops) {
        let sum=0,j=0;
        for(const [x,y,z] of line.points){
          const v=y*ca-z*sa, w=y*sa+z*ca;
          const u=x*cb+w*sb, depth=w*cb-x*sb;
          const s=scale/(1-.13*depth/radius);
          line.coords[j++]=(u*cc-v*sc)*s;
          line.coords[j++]=(u*sc+v*cc)*s;
          sum+=depth;
        }
        line.z=sum/m/radius;
      }
      loops.sort((a,b)=>a.z-b.z);
      ctx.lineJoin='round';
      ctx.lineWidth=mini ? .52 : Math.max(.68,Math.min(1.07,width/220));
      for(const line of loops) {
        const p=line.coords;
        ctx.beginPath();ctx.moveTo(p[0],p[1]);
        for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);
        ctx.closePath();
        ctx.strokeStyle=palette[Math.min(63,Math.max(0,Math.round(31.5+line.z*41)))];
        ctx.stroke();
      }
      canvas.parentElement.classList.add('drawn');
    }
    return {canvas,render,visible:true,last:-100,mini};
  }).filter(Boolean);
  let frame=0;
  function tick(now) {
    frame=0;
    if(document.hidden)return;
    let active=false;
    for(const p of portraits) if(p.visible){
      active=true;
      if(now-p.last >= (p.mini ? 79 : 39)){
        p.render(still.matches?0:now*.001);
        p.last=now;
      }
    }
    if(active&&!still.matches)frame=requestAnimationFrame(tick);
  }
  function sync() {
    for(const p of portraits) p.last=-100;
    if(!frame)frame=requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const io=new IntersectionObserver(entries=>{
      for(const e of entries)portraits.find(p=>p.canvas===e.target).visible=e.isIntersecting;
      sync();
    });
    for(const p of portraits)io.observe(p.canvas);
  }
  still.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',sync);
  sync();
})();

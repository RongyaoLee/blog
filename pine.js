(() => {
'use strict';
const el=id=>document.getElementById(id);
const scene=el('scene'),canvas=el('pine'),sky=el('sky'),flakes=el('flake-field'),star=el('star');
const motion=el('motion'),burst=el('burst'),gifts=el('gifts');
const {sin,cos,PI,pow,min,max,sqrt,abs,exp}=Math, tau=2*PI;
const clamp=(n,a=0,b=1)=>max(a,min(n,b));
let seed=246914;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const sign=()=>rnd()*2-1;
const media=matchMedia('(prefers-reduced-motion: reduce)');
let stopped=media.matches,w,h,cx,cy,unit,dpr,angle=0,spin=0,drag=null,holding=0,burstAt=-10,time=0;
let last=0,raf=0,dirty=true,scatter=0;
const projection=(a,r,y)=>{
  const z=r*cos(a),p=3.2/(3.2-z);
  return [cx+unit*r*sin(a)*p,cy+unit*(.5+(y-.5+z*.068)*p),p];
};
// Branches grow radially off the trunk. Each carries two rows of drooping sprays.
function geometry(dense){
  const pine=[],lights=[];
  function add(x,y,z,d,r,g,b,k=0){
    (k?lights:pine).push(x,y,z,d,k,rnd(),r,g,b);
  }
  const tiers=dense?18:14;
  for(let l=0;l<tiers;l++){
    const t=(l+1)/tiers, radius=.012+.375*pow(t,.97),n=Math.floor(8+24*t);
    for(let b=0;b<n;b++){
      const a=tau*(b+.25*sign())/n+l*2.4,range=radius*(.86+.16*rnd());
      const end=.018+.918*t+sign()*.018, arc=.011+.041*t;
      const lean=sign()*.29, strength=.66+.64*rnd();
      for(let q=0,N=dense?105:40;q<N;q++){
        const u=pow(rnd(),.72),jitter=sign()*(1-u*.83)*(.013+.046*t);
        const v=a+lean*u+sign()*.03;
        const r=u*range+sign()*.009;
        const x=r*sin(v)+jitter*cos(v),z=r*cos(v)-jitter*sin(v);
        const y=end-(1-u)*(.05+.087*t)-arc*sin(u*PI)+abs(jitter)*.74+sign()*(.007+.009*t)-u*u*u*.014;
        const light=(.24+.76*u)*strength*(.32+.77*rnd()), frost=rnd()<.09?pow(u,3)*rnd():0;
        add(x,y,z,(.0037+.006*rnd())*(1.34-.50*u),.015+.09*light+.46*frost,.09+.41*light+.43*frost,.095+.34*light+.49*frost);
        if(q%8===0){
          const tint=rnd();
          add(x,y,z,.0015+rnd()*.004,1,.62+.34*tint,.15+.55*tint,1);
        }
      }
      for(let i=0;i<6;i++){
        const d=.6+.42*rnd(),r=range*d,y=end-arc*sin(d*PI)-(1-d)*.12;
        add(r*sin(a+lean*d),y,r*cos(a+lean*d),.0035+.008*rnd(),1,.49+.42*rnd(),.14+.3*rnd(),2);
      }
    }
  }
  // Three-dimensional strands, with sag between the points tied to the boughs.
  for(let i=0,N=dense?2300:1160;i<N;i++){
    const u=i/N, a=-u*tau*5.35+.9;
    const y=.052+.862*u+.014*sin(a*3.0)*u;
    const r=.014+.398*y+.002*sin(a*9);
    const x=r*sin(a),z=r*cos(a);
    add(x,y,z,.0035,1,.59,.19,1);
    if(i%(dense?15:8)===0){
      add(x,y,z,.011+rnd()*.007,1,.78,.35,2);
      add(x,y,z,.074,1,.46,.09,3);
    }
    if(i%12===0)add(x+sign()*.01,y+sign()*.009,z,.002+rnd()*.003,1,.85,.52,1);
  }
  for(let i=0;i<(dense?2400:850);i++){
    const y=.04+.93*rnd(),r=.395*y+.026+sign()*.045,a=tau*rnd();
    const gold=rnd()>.16;
    add(r*sin(a),y,r*cos(a),.0016+.003*rnd(),gold?1:.32,gold?.82:.95,gold?.43:1,1);
  }
  for(let i=0;i<790;i++){
    const a=tau*rnd(),r=.07+.37*rnd(), q=rnd();
    add(r*sin(a),.995+sign()*.015,r*cos(a),.001+.005*rnd(),1,.64,.25,q<.94?1:2);
  }
  return {buffer:new Float32Array([...pine,...lights]),count:pine.length/9};
}
function webgl(gl){
  const program=gl.createProgram();
  function shader(kind,source){
    const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,`
    precision highp float;
    attribute vec3 point,props,tint;
    uniform vec4 view,scene;
    varying vec3 color;
    varying float kind,alpha;
    void main(){
      float size=scene.x,yaw=scene.y,t=scene.z,k=scene.w,s=props.z;
      float a=yaw+k*(1.2+2.5*s);
      float c=cos(a),d=sin(a);
      vec3 p=point;
      p.xz=vec2(c*p.x+d*p.z,c*p.z-d*p.x);
      p.xz+=k*vec2(cos(1290.0*s),sin(1290.0*s))*(.26+.68*fract(89.0*s));
      p.y+=k*(fract(s*215.0)-.5)*1.17;
      float zoom=3.2/(3.2-p.z);
      vec2 xy=view.zw+size*vec2(p.x*zoom,.5+(p.y-.5+p.z*.068)*zoom);
      gl_Position=vec4(xy/view.xy*vec2(2.,-2.)+vec2(-1.,1.),-p.z*.6,1.);
      kind=props.y;
      float front=smoothstep(-.045,.095,p.z);
      float tw=.68+.32*sin(t*(1.3+3.*fract(s*13.))+91.*s);
      color=tint;
      if(kind<.5){
        color*=mix(.45,1.05,front);
        color=mix(color,vec3(1.,.81,.42)*tw,k*.85);
        alpha=1.;
      }else{
        alpha=(.14+.86*front)*tw;
        if(kind>1.5&&kind<2.5)alpha*=1.55;
      }
      float facet=kind<.5?1.-k*.59:1.;
      gl_PointSize=max(1.1,props.x*size*zoom*facet);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec3 color;
    varying float kind,alpha;
    void main(){
      vec2 uv=gl_PointCoord*2.-1.;
      float d=dot(uv,uv);
      if(d>1.)discard;
      float a=alpha;
      vec3 rgb=color;
      if(kind<.5){
        a*=1.-smoothstep(.12,1.,d);
      }else if(kind<1.5){
        a*=1.-d;
      }else if(kind<2.5){
        rgb+=vec3(.23,.4,.68)*(1.-smoothstep(0.,.19,d));
        a*=.85*exp(-7.*d)+.46*exp(-2.5*d);
      }else{
        a*=.22*exp(-4.5*d);
      }
      gl_FragColor=vec4(rgb*a,a);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL linking failed');
  const {buffer,count}=geometry(true);
  gl.useProgram(program);
  const buf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,buffer,gl.STATIC_DRAW);
  ['point','props','tint'].forEach((name,i)=>{
    const a=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,12*i);
  });
  const viewport=gl.getUniformLocation(program,'view'),params=gl.getUniformLocation(program,'scene');
  gl.enable(gl.BLEND);gl.clearColor(0,0,0,0);
  return ()=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(viewport,canvas.width,canvas.height,cx*dpr,cy*dpr);
    gl.uniform4f(params,unit*dpr,angle,time,scatter);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS,0,count);
    gl.disable(gl.DEPTH_TEST);
    gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS,count,buffer.length/9-count);
  };
}
// Project the same particle cloud with Canvas on devices without WebGL.
function cpu(target){
  const ctx=target.getContext('2d');
  const {buffer:buf,count}=geometry(false);
  const shades=[];
  for(let i=0;i<buf.length;i+=9){
    shades.push('rgb('+Math.round(buf[i+6]*255)+','+Math.round(buf[i+7]*255)+','+Math.round(buf[i+8]*255)+')');
  }
  const bulb=document.createElement('canvas');bulb.width=bulb.height=64;
  const g=bulb.getContext('2d'),light=g.createRadialGradient(32,32,0,32,32,32);
  light.addColorStop(0,'#fffde6');light.addColorStop(.13,'#ffe591');light.addColorStop(.32,'#ff9e374d');light.addColorStop(1,'#f66b1200');
  g.fillStyle=light;g.fillRect(0,0,64,64);
  return ()=>{
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    let c=cos(angle),s=sin(angle);
    for(let i=0,j=0;i<buf.length;i+=9,j++){
      if(j===count)ctx.globalCompositeOperation='lighter';
      const mode=buf[i+4],u=buf[i+5];
      let x=c*buf[i]+s*buf[i+2],z=c*buf[i+2]-s*buf[i],y=buf[i+1];
      if(scatter){
        x+=scatter*cos(u*55+angle)*(.32+.7*u);z+=scatter*sin(u*55+angle)*(.3+.67*u);
        y+=scatter*((u*134%1)-.5)*1.17;
      }
      if(z<-.045&&mode>0&&scatter===0)continue;
      const p=3.2/(3.2-z),px=cx+unit*x*p,py=cy+unit*(.5+(y-.5+z*.068)*p);
      const r=max(.8,unit*buf[i+3]*p);
      if(mode>=2){
        const span=r*(mode===2?2.65:1);
        ctx.globalAlpha=(mode===2?.87:.23)*(.7+.3*sin(time*3+u*77));
        ctx.drawImage(bulb,px-span/2,py-span/2,span,span);
      }else{
        ctx.fillStyle=mode===0&&scatter>.4?'#e3b469':shades[j];
        ctx.globalAlpha=mode?.5+.5*sin(time*2+u*30):z>0?.84:.45;
        ctx.fillRect(px-r/2,py-r/2,r,r);
      }
    }
    ctx.globalCompositeOperation='source-over';
  };
}
let drawTree,active=canvas;
try{
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:true,powerPreference:'low-power'});
  if(gl)drawTree=webgl(gl);
}catch{}
function fallback(){
  active=document.createElement('canvas');
  active.setAttribute('aria-hidden','true');
  canvas.replaceWith(active);
  drawTree=cpu(active);
}
if(!drawTree)fallback();
else canvas.addEventListener('webglcontextlost',()=>{fallback();resize()});
const snow=flakes.getContext('2d'),points=Array.from({length:245},()=>[rnd(),rnd(),rnd(),rnd()*tau]);
function snowfall(){
  snow.setTransform(dpr,0,0,dpr,0,0);snow.clearRect(0,0,w,h);
  snow.fillStyle='#ecfaff';
  for(let i=0;i<(w<550?104:points.length);i++){
    const [px,py,scale,phase]=points[i],xx=px*w+sin(time*.39+phase)*22,yy=((py+time*(.015+.057*scale))%1)*h;
    snow.globalAlpha=.22+.5*scale+.18*cos(time+phase);
    snow.beginPath();snow.arc(xx,yy,.38+scale*scale*1.4,0,tau);snow.fill();
  }
}
function resize(){
  w=scene.clientWidth;h=scene.clientHeight;dpr=min(devicePixelRatio||1,w>740?1.65:2);
  const top=document.querySelector('.mast').getBoundingClientRect().bottom+min(44,h*.056);
  const bottom=document.querySelector('.actions').getBoundingClientRect().top-5;
  unit=max(90,min(w*1.09,(bottom-top)/1.085));
  cx=w/2;cy=top+max(0,bottom-top-unit*1.085)*.47;
  for(const c of [active,sky,flakes]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
  if(window.paintSky)window.paintSky(sky,w,h,cx,cy,unit);
  dirty=true;
  schedule();
}
let slots=[];
for(const [y,n,start] of [[.52,6,0],[.225,3,-.32],[.37,5,.45],[.683,8,.36],[.85,9,-.08]]){
  for(let j=0;j<n;j++)slots.push({a:start+j*tau/n,y:y+.019*sin(j*4.12),r:.396*y+.021});
}
function hang(items,focus){
  const frag=document.createDocumentFragment();
  slots.forEach((slot,i)=>{
    const item=items[i%items.length],button=document.createElement('button');
    button.className='ornament'+(item.mine?' mine':'');
    button.setAttribute('aria-label','打开第 '+(i+1)+' 颗祝福彩蛋');
    const ball=document.createElement('span');
    ball.className='ball c'+item.avatar;
    button.append(ball);
    button.onclick=()=>window.readOrnament(item);
    slot.button=button;frag.append(button);
  });
  gifts.replaceChildren(frag);
  if(focus){angle=0;spin=0;holding=time+4;burstAt=-10}
  dirty=true;schedule();
}
function moveGifts(){
  const fade=clamp(1-scatter*3.4);
  const radius=clamp(unit*.050,17,35);
  for(const {a,y,r,button} of slots){
    if(!button)continue;
    const az=a+angle,front=cos(az),visible=front>.14&&fade>.1;
    if(button.hidden===visible)button.hidden=!visible;
    if(!visible)continue;
    const [x,yy,p]=projection(az,r,y);
    const scale=p*(.84+.12*front);
    button.style.transform='translate3d('+(x-22)+'px,'+(yy-22)+'px,0) scale('+scale+')';
    button.style.opacity=clamp((front-.14)*3)*fade;
    button.style.setProperty('--sz',radius+'px');
  }
  const ss=clamp(unit*.128,39,80)/63;
  star.style.transform='translate3d('+(cx-39)+'px,'+(cy-39)+'px,0) scale('+ss+') rotate('+(scatter*144)+'deg)';
}
const modal=()=>!!document.querySelector('dialog[open]');
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
  raf=0;
  const playing=!stopped&&!modal();
  if(!playing&&!dirty)return;
  if(!dirty&&now-last<(active===canvas?26:38)){schedule();return}
  const dt=min(.055,(now-last)/1000);last=now;
  if(playing){
    time+=dt;
    if(!drag && time>=holding){
      angle+=dt*(.115+spin);spin*=exp(-dt*2.6);
    }
  }
  const t=time-burstAt;
  scatter=t<3.4?pow(max(0,sin(t/3.4*PI)),1.8):0;
  drawTree();moveGifts();snowfall();dirty=false;
  if(playing)schedule();
}
function refresh(){dirty=true;schedule()}
function labelMotion(){
  motion.title=stopped?'播放动画':'暂停动画';motion.setAttribute('aria-label',motion.title);
  motion.querySelector('path').setAttribute('d',stopped?'M7 5 18 12 7 19Z':'M8 5v14M16 5v14');
}
function explode(){
  if(media.matches&&stopped){el('draw').click();return}
  stopped=false;labelMotion();burstAt=time;refresh();
}
burst.onclick=star.onclick=explode;
motion.onclick=()=>{stopped=!stopped;burstAt=-10;labelMotion();refresh()};
media.addEventListener?.('change',()=>{stopped=media.matches;burstAt=-10;labelMotion();refresh()});
let ignore=false;
scene.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  ignore=false;spin=0;drag={x:e.clientX,t:e.timeStamp,down:e.clientX,id:e.pointerId};
});
scene.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!ignore&&abs(e.clientX-drag.down)<5)return;
  if(!ignore){ignore=true;scene.setPointerCapture(e.pointerId)}
  const delta=(e.clientX-drag.x)*3.75/unit;
  spin=clamp(.55*spin+.45*delta*1000/max(10,e.timeStamp-drag.t),-4,4);
  angle+=delta;drag.x=e.clientX;drag.t=e.timeStamp;refresh();
});
function release(e){
  if(!drag||e.pointerId!==drag.id)return;
  if(stopped||e.timeStamp-drag.t>95)spin=0;
  if(!ignore)holding=time+1;
  drag=null;
}
scene.addEventListener('pointerup',release);scene.addEventListener('pointercancel',release);
scene.addEventListener('click',e=>{if(ignore&&e.detail!==0){e.preventDefault();e.stopPropagation()}ignore=false},true);
window.addEventListener('keydown',e=>{
  if(modal()||!['ArrowRight','ArrowLeft'].includes(e.key))return;
  angle+=e.key==='ArrowRight'?.27:-.27;holding=time+1;refresh();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else refresh()});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',refresh));
window.addEventListener('resize',resize);
window.pine={hang,resize};
labelMotion();resize();
})();

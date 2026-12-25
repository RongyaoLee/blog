// Pixel scenes for the journal. Logical sizes stay fixed as the cards resize.
(() => {
'use strict';
const {sin,cos,round,floor,PI}=Math;
const noise=n=>{const v=sin(n*732.511+38)*912.51;return v-floor(v)};
function pen(g) {
  function box(x,y,w,h,c) {
    g.fillStyle=c;
    g.fillRect(round(x),round(y),round(w),round(h));
  }
  const dot=(x,y,c)=>box(x,y,1,1,c);
  function line(x,y,a,b,c) {
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))));
    for(let i=0;i<=steps;i++) dot(x+(a-x)*i/steps,y+(b-y)*i/steps,c);
  }
  function oval(x,y,w,h,c) {
    for(let j=-h;j<=h;j++) {
      const r=round(w*Math.sqrt(1-j*j/((h+.38)**2)));
      box(x-r,y+j,r*2+1,1,c);
    }
  }
  function tile(x,y,w,h,c){
    box(x+1,y,w-2,h,c); box(x,y+1,w,h-2,c);
  }
  return {dot,box,line,oval,tile};
}

// A little personal homepage coming back to life in the afternoon light.
function reopening(g,t) {
  const {dot,box,line,oval,tile}=pen(g);
  const dark='#422c46',ink='#2d2841',wood='#945051',light='#fff5cc';
  // Sky, drifting clouds, distant hillside and rooftops, seen through the glass.
  ['#5888b1','#70a8c8','#8bc4d0','#a5d5d2','#c6e4cd','#f6e2b9','#ffd599','#ffba83'].forEach((c,i)=>box(0,i*8,128,8,c));
  for(let i=0;i<7;i++) {
    const x=((i*61+t*(1+i%3*.3))%205)-38,y=9+round(noise(i+57)*27);
    const cloud=i%2?'#ffe1c1':'#ffefcd';
    for(let j=0;j<4;j++) {
      const h=round(noise(i*13+j)*6)+1;
      oval(x+j*7,y-h*.5,7,h,cloud);
    }
    box(x-9,y+1,42,2,cloud);box(x-13,y+3,52,1,'#ffffff82');
    box(x-5,y+1,17,1,'#ffc2a5');
  }
  for(let j=0;j<2;j++)for(let x=0;x<128;x++){
    const y=round(42+j*5+sin(x*.12+j*3)*3+sin(x*.26)*1.1+noise(x)*1.7);
    box(x,y,1,62-y,j?'#608489':'#88a4a0');
  }
  for(let x=0;x<128;x+=12){
    const y=round(noise(x)*6)+46;
    box(x,y,11,16,'#e19570');box(x+1,y,7,16,'#ffc688');
    box(x-1,y-1,13,2,'#805662');
    for(let j=0;j<3;j++)box(x+2+j*2,y+3,1,3,'#956066');
  }
  for(let i=0;i<3;i++) {
    const x=round((t*5+i*7+74)%165)-9, y=round(14+i%2*4+sin(t+i)*1.4);
    const flap=round(sin(4*t+i)*1.3);
    line(x-2,y-flap,x,y+1,'#556485');line(x,y+1,x+2,y-flap,'#556485');
  }
  // Oak window frame and a slant of sunlight.
  for(const x of [-3,27,97,123]){
    box(x,0,7,66,dark);box(x+1,0,5,63,wood);box(x+4,0,2,62,'#e99460');
    box(x+6,0,1,59,'#ffe89a');
  }
  box(0,0,128,4,dark);box(0,4,128,2,wood);box(0,6,128,1,'#feb87f');
  box(0,59,128,12,dark);box(0,59,128,2,'#ffd580');box(0,61,128,3,wood);
  for(let y=0;y<59;y++) {
    box(105-y*.68,y,9,1,'#fff8d82b');box(117-y*.68,y,2,1,'#fff8d82b');
  }
  // The desk.
  box(0,68,128,28,'#c37357');
  for(let y=68;y<96;y++)box(101-(y-68)*1.7,y,60,1,'#f69b61');
  for(let i=0;i<45;i++)box(noise(i)*128,68+noise(110+i)*27,2+noise(149+i)*17,1,i%3?'#f3bb724f':'#721f3f36');
  for(const y of [75,88]){box(0,y,128,1,'#88424c');box(0,y+1,128,1,'#ffba74');}
  // Potted trailing plant, small leaves swaying in a draught.
  function leaf(x,y,s,k){
    const c=['#244a4b','#39715a','#63a355','#adcb59'][k];
    oval(x+s*2,y,3,2,c);box(x+(s>0?3:-5),y-2,3,2,c);
    line(x,y+1,x+s*3,y-1,k<2?'#69a954':'#d2dc68');
  }
  for(let i=0;i<4;i++) {
    for(let j=0;j<7-i;j++){
      const y=1+4*j,x=2+i*6+round(sin(j+t*.9+i)*1.3);
      box(x,y,1,5,'#3d6053');leaf(x,y+1,j%2?1:-1,(j+i)%4);
    }
  }
  oval(16,73,15,3,'#753a48');
  tile(7,56,17,17,dark);box(8,57,15,14,'#b34f44');box(15,58,7,13,'#ff8850');
  box(20,60,2,10,'#ffbd66');tile(5,54,21,5,dark);box(6,55,19,2,'#ff9951');box(16,55,9,1,light);
  for(let i=0;i<5;i++){
    const x=round(15+sin(i*5.2)*9+sin(t*.75+i)),y=round(32+noise(40+i)*14);
    line(15,54,x,y,'#324744');
    for(let j=0;j<3;j++)leaf(x+(15-x)*j*.24,y+j*4,(i+j)%2?1:-1,(i+j)%4);
  }
  // Computer casing, bevels and glass.
  oval(56,77,42,5,'#793b4a');tile(37,65,43,11,ink);box(39,67,39,6,'#a26960');box(41,70,36,3,'#e29d6a');
  tile(29,22,58,48,ink);tile(30,23,56,45,'#9f675f');tile(32,22,56,46,dark);
  tile(33,23,54,44,'#f7bc83');box(34,23,52,2,light);box(85,25,2,39,'#ffe9aa');
  box(34,25,2,40,'#c6886a');box(36,65,48,2,'#dd926b');
  tile(37,27,46,33,'#ffdc99');tile(37,27,46,32,'#98605c');tile(38,28,44,30,ink);
  tile(39,29,42,28,'#234656');tile(40,30,40,26,'#32616b');
  for(let y=31;y<=55;y+=2)box(40,y,40,1,'#20364a39');
  // A tiny browser, a folded page, a blinking caret, lines being typed.
  tile(44,33,32,20,'#142d40');tile(44,32,32,20,'#b6ebc2');
  box(44,35,32,1,'#225463');
  for(let x=46;x<=50;x+=2)dot(x,33,'#217874');
  box(46,38,8,7,'#538f86');box(48,39,4,3,'#f2e4a9');box(47,42,6,3,'#e19779');
  box(49,40,1,1,dark);box(51,40,1,1,dark);
  box(56,38,14,2,'#286477');box(56,42,17,1,'#589f8a');box(56,44,11,1,'#589f8a');
  const typed=Math.min(23,round(((t+2)%6)*6));
  if(typed)box(46,48,typed,1,'#326270');
  if(t%1.15<.7)box(47+typed,47,2,3,'#24796c');
  for(let i=0;i<12;i++)box(41+i,30,1,12-i,'#b7edf344');
  box(38,62,7,2,'#93525b');box(39,62,5,1,'#fff6ca');
  box(72,62,6,2,wood);box(79,62,2,2,sin(t*4)>.45?'#faf589':'#7fc35d');
  // Books, a tea cup and a curl of steam.
  for(let i=0;i<3;i++){
    const x=[100,97,101][i],y=64-i*5;
    box(x,y,34,6,dark);box(x+1,y+1,31,4,['#526a8b','#c45348','#45807b'][i]);
    box(x+4,y+2,23,2,'#ffe0a0');box(x+11,y+2,11,1,'#d08a68');
  }
  oval(99,80,15,3,'#994848');tile(102,68,9,10,ink);tile(103,69,7,8,'#ffe1a2');tile(104,70,5,5,wood);
  tile(88,65,18,16,ink);tile(89,66,16,14,'#f5a068');box(94,67,10,12,'#ffe1a1');box(102,69,2,8,light);
  oval(97,66,8,2,'#ffefb9');oval(97,66,7,1,'#693845');box(98,65,4,1,'#bd7359');
  for(let i=0;i<2;i++)for(let j=0;j<12;j++){
    const a=(j+t*4+i*6)%12;
    box(94+5*i+sin(a*.6+t*1.9)*1.4,62-a,2,1,a<8?'#fff9dee6':'#fff5db98');
  }
  // Keys, return key and a wired mouse.
  for(let j=0;j<=9;j++){
    const d=round(j*.45);
    box(35-d,78+j,43+d*2,1,ink);
    if(j>0&&j<8)box(36-d,78+j,41+d*2,1,j%2?'#ffe2a4':'#b97860');
  }
  for(let j=0;j<3;j++)for(let i=0;i<11;i++)box(37-j+i*4,79+j*2,1,2,'#815460');
  box(46,84,19,1,light);box(74,81,4,2,'#ea694d');
  line(81,75,87,85,ink);tile(83,83,11,7,ink);tile(84,83,9,6,'#ffcf8e');box(88,83,1,3,wood);
  // Folded page in the foreground.
  for(let y=0;y<15;y++){
    box(-3,82+y,22+y,1,dark);
    if(y)box(-3,82+y,20+y,1,'#ffecb1');
    if(y%3===1)box(0,82+y,13+y,1,'#cf966c');
  }
  line(3,94,21,86,dark);line(3,93,21,85,'#474666');line(4,92,15,87,'#6c7598');
  for(let i=0;i<18;i++){
    const x=2+noise(23*i)*123+2*sin(t+i),y=57-(t*(.65+noise(i))+noise(i+13)*56)%56;
    if(x>28&&x<88&&y>20)continue;
    if(sin(i+t*1.5)>.33)dot(x,y,'#fffbd0');
  }
}

function fireworks(g,t){
  const round=Math.round, sin=Math.sin, cos=Math.cos, tau=2*Math.PI;
  const box=(x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(round(x),round(y),w,h); };
  const p=(x,y,c)=>box(x,y,1,1,c);
  function line(x,y,u,v,c){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    for(let i=0;i<=n;i++) p(x+(u-x)*i/n,y+(v-y)*i/n,c);
  }
  function disk(x,y,r,c){
    for(let i=-r;i<=r;i++){
      const a=Math.floor(Math.sqrt(r*r-i*i));
      box(x-a,y+i,a*2+1,1,c);
    }
  }
  function star(x,y,c){
    box(x-1,y,3,1,c); box(x,y-1,1,3,c); p(x,y,'#fffde4');
  }
  const rand=i=>{const a=sin(i*45.173+13.92)*4815.1;return a-Math.floor(a)};
  const navy='#10122f', pine='#171d43', shadow='#313963', snow='#e1f4ff', ice='#91aee6';
  // Stepped twilight and distant clouds.
  const sky=['#0c1031','#12143e','#171a4e','#1c215d','#242b70','#313780','#42458e','#5c569a','#8070ac','#a185ae'];
  sky.forEach((c,i)=>box(0,i*6,128,6,c));
  for(let i=0;i<30;i++)box(rand(i)*132-10,36+rand(i+1)*19,5+round(20*rand(i+5)),1,'#9d8ad637');
  for(let i=0;i<98;i++){
    const x=rand(i*7)*127,y=rand(i+220)*53;
    if(sin(t*3+i*2)>.975)star(x,y,'#748dd1');
    else p(x,y,sin(t*2+i)>.4?'#ccdfff':'#6677b7');
  }
  const colors=[
    ['#fffce4','#ffea83','#ffae39','#f86d2a','#ff932312'],
    ['#fff2dd','#ffadb4','#ff5b82','#df3d70','#ff42771b'],
    ['#effffb','#96ffea','#30eac8','#29a5cd','#30dfdc15']
  ];
  function shell(x,y,r,age,c,seed){
    const [white,light,hot,dim,fog]=colors[c],drift=rand(seed)*8-4;
    if(age<0){
      const u=1+age/.94;
      if(u<0)return;
      for(let i=10;i>=0;i--){
        const a=1-u+i*.025;
        p(x+drift*a,y+(60-y)*(.32*a+.68*a*a),i>4?dim:light);
      }
      star(x+drift*(1-u),y+(60-y)*(.32*(1-u)+.68*(1-u)**2),light);
      return;
    }
    if(age>2.28)return;
    for(let k=1;k<=4;k++)disk(x,y,round(r*(.28*k)*Math.min(1,age*4)*(1-age/2.5)),fog);
    const n=r>20?28:19;
    for(let i=0;i<n*1.5;i++){
      const a=(i+rand(i+seed)*.39)*tau/n;
      const speed=(.80+rand(i*17+seed)*.28)*(i>=n?.53:1);
      const life=1.33+rand(i*9+seed)*.83;
      if(age>life)continue;
      const pos=v=>{
        const d=r*speed*(1-Math.exp(-3.45*v));
        return [x+d*cos(a)+v*v*.7,y+d*sin(a)+v*v*5.3];
      };
      const [hx,hy]=pos(age);
      for(let j=1;j<=8;j++){
        const q=age-j*(.04+Math.min(age,.86)*.061);
        if(q<.055||j>5&&i%2||age>1.15&&j%2)continue;
        const [ax,ay]=pos(q);
        p(ax,ay,j>4||age>1.3?dim:hot);
      }
      if(age>life-.46&&sin(t*21+i)<-.13)continue;
      if(i%6===0&&age<1.15)star(hx,hy,light);
      else p(hx,hy,age>life-.42?hot:i%3?white:light);
      if(age<1&&i%3===1)p(hx+cos(a),hy+sin(a),light);
    }
    if(age<.44)disk(x,y,round(4*(1-age/.44)),white);
    if(age<.82){
      const r0=age*7;
      for(let i=0;i<9;i++)line(x+cos(i*.698)*r0*.55,y+sin(i*.698)*r0*.55,
        x+cos(i*.698)*r0,y+sin(i*.698)*r0,i%2?hot:light);
    }
    if(age<1)star(x,y,light);
  }
  // Staggered launches: a full golden chrysanthemum at the initial frame.
  const shows=[[63,21,23,.61,0],[23,24,16,.85,1],[103,19,15,.44,2],[88,30,14,2.38,1],[39,16,13,3.37,2]];
  shows.forEach(([x,y,r,offset,c],i)=>{
    const clock=t+offset+.94, cycle=Math.floor(clock/4.5);
    const variation=cycle%3;
    shell(x+(variation?rand(i+cycle)*8-4:0),y+(variation?rand(7*i+cycle)*6-3:0),r,
      clock%4.5-.94,(c+variation)%3,i*19+variation);
  });
  // Distant city, courtyard snow and the approach to the school.
  for(let i=0;i<24;i++){
    const x=i*6,y=51+round(rand(i+4)*9);
    box(x,y,7,20,'#424774');
    box(x,y,7,1,'#a0a7d4');
    for(let j=0;j<3;j++) if(rand(i*3+j)>.43)box(x+j*2,y+2,1,2,'#f3bd86');
  }
  box(0,72,128,24,ice);
  box(0,79,128,6,'#b8d6f7'); box(0,87,128,10,'#cbdefa');
  for(let y=77;y<96;y++){
    const w=5+round((y-77)*.89);
    box(64-w,y,w*2+1,1,y%5===0?'#627da6':'#8197b9');
    if(y<90)box(62-round(rand(y)*4),y,3+round(rand(y+2)*6),1,'#efbd96');
    p(64-w,y,snow); p(64+w,y,snow);
  }
  // Snow-covered roof, brick pilasters and individual panes.
  box(13,56,102,23,'#57394d');
  box(12,55,104,3,navy);box(13,54,102,2,ice);box(14,54,100,1,snow);
  for(let i=0;i<14;i++){
    const x=16+i*7;
    box(x-1,58,1,20,'#865064');
    for(let j=0;j<3;j++){
      const y=59+j*7, lit=rand(i*5+j)>.29;
      box(x,y,5,5,'#241f43');box(x,y+5,5,1,'#a4b4d6');
      box(x+1,y+1,3,3,lit?'#ffb257':'#48628e');
      if(lit)box(x+1,y+1,3,1,'#fff3a3');
      box(x+2,y+1,1,3,lit?'#bb6638':'#263157');
    }
  }
  box(51,53,27,26,'#70404b');box(54,55,21,22,'#3c2843');
  for(let i=0;i<10;i++){
    box(50+i,53-i,29-2*i,1,'#844452');
    box(49+i,52-i,3,1,ice);box(77-i,52-i,3,1,ice);
  }
  for(const s of [-1,1]){
    line(64,42,64+15*s,52,navy);line(64,41,64+15*s,51,snow);
  }
  disk(64,49,4,navy);disk(64,49,3,'#ffdc87');box(64,47,1,3,navy);
  for(let i=0;i<4;i++){
    const x=53+i*7;
    box(x,55,2,23,'#c18d84');box(x,55,1,23,'#f1bd92');
    if(i<3)for(let j=0;j<2;j++){
      box(x+3,56+j*6,3,4,'#ffb653');box(x+3,56+j*6,3,1,'#fff6be');
      box(x+4,57+j*6,1,3,'#b6634d');
    }
  }
  box(50,53,29,1,snow);box(50,54,29,1,shadow);
  box(56,68,17,2,navy);box(56,68,17,1,ice);
  box(59,70,11,8,'#feaa59');box(60,70,9,3,'#fff5b5');
  for(let x=61;x<69;x+=3)box(x,70,1,8,'#8e4850');
  for(let j=0;j<3;j++)box(56-j,78+j,17+2*j,1,j%2?'#635870':snow);
  function fir(x,y,h){
    box(x-1,y-h,3,h,navy);
    for(let j=0;j<4;j++){
      const top=y-h+round(j*h*.17);
      for(let k=0;k<h*.34;k++){
        const w=round(k*(.38+j*.09));
        box(x-w,top+k,2*w+1,1,k<h*.19?pine:navy);
        if(k<h*.17){
          box(x-w,top+k,1+w,1,k<h*.11?snow:ice);
          p(x+w,top+k,ice);
        }
        if(k>3&&k%4===0)box(x-w,top+k,w,1,shadow);
      }
    }
  }
  for(const side of [-1,1]){
    fir(64+side*36,81,25);fir(64+side*48,83,35);fir(64+side*60,88,47);
    const x=64+side*25;
    disk(x,84,4,'#758ec2');box(x-1,69,2,16,navy);box(x-2,82,4,3,navy);
    disk(x,67,9,'#ff94392d');disk(x,67,5,'#ffac3e4b');
    box(x-2,64,5,6,navy);box(x-1,65,3,4,'#ffb448');box(x,65,1,4,'#fffadb');
    box(x-3,63,7,1,ice);box(x-2,62,5,1,snow);
  }
  for(let i=0;i<42;i++){
    const x=round(rand(i+502)*126),y=round(84+rand(i+51)*11);
    if(Math.abs(x-64)>24)box(x,y,2+i%6,1,i%3?ice:snow);
  }
  for(let i=0;i<58;i++){
    const y=(rand(i+415)*96+t*(2+i%5))%96,x=rand(i+342)*127+2*sin(t*.72+i);
    p(x,y,i%3?'#eaf7ffab':'#fdfbff');
  }
}


// Small illustrations in the archive use a coarser grid to stay legible at 44px.
function greeting(g,t) {
  const {dot,box,line,oval,tile}=pen(g);
  const ink='#462641',red='#bc3246',gold='#ffd06b';
  box(0,0,48,48,'#301f42');
  oval(25,22,22,22,'#502442');oval(25,22,18,18,'#782c41');
  for(let i=0;i<24;i++) {
    const x=round(noise(i+31)*48),y=(48*noise(i+729)+t*(2+i%5))%48;
    dot(x,y,i%2?'#ffc26d':'#fff2c9');
    if(i%4===0)dot(x+1,y,'#ffc26d');
  }
  const x=24+round(1.5*sin(t*1.45));
  line(23,0,x,9,gold);line(24,0,x+1,9,red);
  tile(x-7,7,15,5,ink);box(x-6,8,13,2,gold);
  oval(x,21,15,11,ink);oval(x,21,14,10,red);
  oval(x,21,11,10,'#fa5440');oval(x,21,7,10,sin(t*3)>.45?'#ffab47':'#ff8737');
  for(const j of [-1,1]){
    for(let y=-9;y<=9;y++){
      const w=Math.sqrt(1-y*y/100);
      dot(x+j*11*w,21+y,'#9c2942');dot(x+j*6*w,21+y,'#cd3735');
    }
  }
  box(x-1,13,3,15,'#ffcb62');box(x,15,1,8,'#ffe995');
  tile(x-7,31,15,4,ink);box(x-6,32,13,2,gold);box(x-4,34,9,1,'#ca6537');
  const end=x+round(2*sin(t*1.45-.6));
  for(let j=-2;j<=2;j++)line(x+j,36,end+j,44,j%2?red:'#ff8547');
  box(x-1,35,3,3,gold);
}
function host(g,t) {
  const {box,dot,oval,line}=pen(g);
  ['#342257','#69406c','#975479','#c76f80','#f69877','#ffa878'].forEach((c,i)=>box(0,8*i,48,8,c));
  oval(24,21,15,15,'#ffc275');oval(24,20,14,14,'#ffe5a4');
  for(let i=0;i<21;i++)dot(noise(i)*47,noise(i+31)*21,'#fff6dd');
  for(let i=0;i<50;i++)box(i,40+sin(i*.2)*3-noise(i)*5,1,23,'#643664');
  for(let i=0;i<50;i++)box(i,45-sin(i*.21)*2-noise(i+21)*5,1,18,'#35224e');
  const c='#231d40',y=23+round(1.2*sin(t*2.7));
  for(const s of [-1,1]){
    const flap=cos(5*t)*6;
    for(let i=0;i<18;i++){
      const u=i/18;
      const top=round(y-1-6*sin(u*2.4)-flap*u);
      const hem=round(y+5-7*u-3*Math.abs(sin(i*.52))-u*flap);
      box(24+(4+i)*s,top,1,Math.max(1,hem-top),c);
      if(i>3&&i<16)dot(24+(4+i)*s,top+1,'#57315f');
    }
    for(let j=0;j<6;j++)box(24+s*3-1,y-8+j,2+floor(j/3),1,c);
  }
  oval(24,y,5,6,c);oval(24,y+4,3,4,c);
  box(21,y-1,2,1,'#ffa96a');box(26,y-1,2,1,'#ffa96a');
}
function survey(g,t) {
  const {box,dot,tile,line,oval}=pen(g);
  const ink='#18394e',paper='#f8e5ad';
  box(0,0,48,48,'#24646c');
  for(let i=0;i<48;i+=5){box(i,0,1,48,'#307777');box(0,i,48,1,'#307777');}
  tile(5,8,37,33,ink);tile(6,7,35,32,paper);
  for(let x=7;x<40;x++){
    const v=round(13+sin(x*.43)*4+cos(x*.11)*3);
    box(x,v,1,7,'#89bd86');box(x,v+7,1,2,'#73bdc9');
    box(x,28+sin(x*.28)*4,1,4,'#d5cb8f');
  }
  for(const i of [17,29])box(i,7,2,32,'#84624730');
  for(const [x,y] of [[11,13],[34,15],[11,31],[24,25]])oval(x,y,2,2,'#da5b47');
  const x=23+round(4*cos(t*1.45)),y=22+round(2*sin(t*1.45));
  for(let j=0;j<13;j++)oval(x+7+j,y+7+j,3,3,ink);
  line(x+10,y+9,x+19,y+18,'#588190');
  oval(x,y,12,12,ink);oval(x,y,10,10,'#a4e2df');oval(x,y,8,8,'#60b7bc');
  oval(x-2,y+1,6,4,'#b5d798');oval(x+1,y+4,6,2,'#d8df9a');
  oval(23,22,3,3,'#d8523f');dot(23,22,'#fff5aa');
  line(x-6,y-3,x-3,y-6,'#ffffff');dot(x-1,y-7,'#ffffff');
}


function christmas(g,t) {
  const {dot,box,line,oval,tile}=pen(g);
  const snow='#e1f7ff',light='#fff8bf',gold='#ffbd46',pine='#082c39';
  ['#081431','#0c1e40','#10294e','#16385c','#20506b','#326580','#588498'].forEach((c,i)=>box(0,10*i,128,10,c));
  for(let i=0;i<68;i++){
    const x=noise(i)*128,y=noise(i+93)*46;
    dot(x,y,sin(i+t*2)>.3?light:'#85aec8');
    if(i%13===0){box(x-1,y,3,1,snow);box(x,y-1,1,3,snow)}
  }
  for(let j=0;j<2;j++)for(let x=0;x<128;x+=3+j*4){
    const y=round(53+9*j+5*sin(x*.08+j)), h=round(noise(x+j)*12)+6+j*5;
    const c=j?'#103146':'#214663';
    box(x,y,4+j*4,74-y,c);
    for(let k=0;k<h;k++){
      const r=floor(k*.22+k%5*.28);
      box(x-r,y-h+k,2*r+1,1,c);
      if(j&&k%5===4)box(x-r,y-h+k,2,1,'#719aaa');
    }
  }
  box(0,71,128,25,'#709cc2');
  oval(16,73,61,7,'#a6cdea');oval(105,73,45,6,'#c4e4ef');
  // Cabin, chimney smoke and a path through the drifts.
  for(let i=0;i<8;i++){
    const a=(i+t*2)%8;
    oval(115+sin(a)*2+a,51-a*2,2,1,'#aacfe04a');
  }
  box(98,60,22,11,'#703947');box(113,51,4,10,'#52293e');
  for(let i=0;i<12;i++){
    box(109-i,49+i,2*i+1,1,'#502e44');
    box(108-i,48+i,3,2,snow);box(109+i,49+i,2,2,'#97bfd5');
  }
  box(107,63,5,8,'#301e38');
  for(const x of [102,109,116]){
    const y=x===109?57:65;
    oval(x,y,6,5,'#ff9e313b');box(x-2,y-2,5,5,gold);
    box(x-2,y-2,2,2,light);box(x,y-2,1,5,'#a55331');box(x-2,y,5,1,'#a55331');
  }
  for(let i=0;i<25;i++)box(105-1.4*i+sin(i*.27)*6,71+i,7+i,1,'#6083ad');
  oval(33,95,62,19,'#b0d6ed');oval(58,84,38,5,'#567999');
  box(54,71,9,13,'#412c36');box(55,74,3,9,'#93503a');
  // Drooping boughs, with cool highlights along the snowline.
  for(const [top,end,r] of [[48,77,30],[35,61,24],[24,45,17],[14,31,11]]){
    for(let x=-r;x<=r;x++){
      const u=Math.abs(x)/r, y=round(top+(end-top-5)*u+noise(x+top)*2);
      const base=round(end-5*u+2*sin(x*.87));
      box(58+x,y,1,base-y+2,pine);
      box(58+x,y,1,Math.max(0,base-y-1),x<0?'#116051':'#0b4846');
      box(58+x,y,1,2+noise(x)*3,x<0?'#409980':'#287863');
      if(u>.57&&sin(x*1.24)>.1)box(58+x,y,1,2,snow);
    }
    for(let i=0;i<r;i++){
      const x=(noise(i+end)-.5)*r*1.45;
      line(58+x,end-6-noise(i)*4,58+x+Math.sign(x)*2,end-4,'#08364088');
    }
  }
  // Each strand lights up from the left.
  for(const [y,r] of [[26,6],[39,12],[54,18],[69,24]]){
    for(let x=-r;x<=r;x++){
      const a=58+x,b=y-round(4*x*x/(r*r));
      dot(a,b,'#bc8740');
      if(x%4)continue;
      const on=sin(t*3-x*.22-y)>.05;
      oval(a,b,on?4:2,on?4:2,'#ffbf3038');
      box(a-1,b,3,1,on?gold:'#ca792e');
      if(on)box(a,b-1,1,3,light);
      dot(a,b,on?'#fffce3':gold);
    }
  }
  for(const [x,y] of [[57,21],[53,32],[63,34],[68,45],[48,46],[57,49],[42,59],[54,61],[65,60],[74,57],[36,70],[48,73],[61,75],[74,71],[81,68]]){
    const red=x%3!==0;
    dot(x,y-3,gold);tile(x-2,y-2,5,5,red?'#a01b3f':'#bb6425');
    tile(x-2,y-2,4,4,red?'#ff4348':gold);dot(x-1,y-1,light);
  }
  oval(58,11,10,10,'#ffb53720');oval(58,11,6,6,'#ffb5374d');
  [0,1,1,2,6,5,4,3,3].forEach((r,i)=>box(58-r,5+i,2*r+1,1,gold));
  for(let i=0;i<3;i++){box(54,14+i,3-i,1,gold);box(60+i,14+i,3-i,1,gold)}
  box(58,7,1,6,light);box(55,10,7,1,light);
  if(sin(t*3)>.25){box(58,3,1,2,light);dot(50,9,light);dot(66,9,light)}
  for(let i=0;i<92;i++){
    const x=(noise(i+22)*128+4*sin(i+t))%128,y=(noise(i+71)*100+t*(4+i%8))%100-2;
    dot(x,y,i%3?'#deffffad':snow);
    if(i%16===0){box(x-1,y,3,1,snow);box(x,y-1,1,3,snow)}
  }
}

// A study companion turns the page, checks the answer and smiles.
function zhixu(g,t){
  const {box,dot,line,oval,tile}=pen(g);
  const ink='#212442',blue='#455986',sky='#93cfe2',cream='#fff2cb',white='#fffcef';
  const coral='#ef6152',yellow='#ffcb51',chalk='#7cc8bb';
  const phase=t%5,turn=(phase-1)/1.25;
  const progress=phase<1?1:Math.min(1,Math.max(0,(phase-2.55)*2));
  const happy=progress===1, y=round(sin(t*PI*.8)*2)+(happy?0:2);
  // Chalkboard and an illuminated path through a small neural net.
  for(let i=0;i<6;i++)box(0,i*11,128,11,['#133450','#173e56','#1b495d','#215663','#25616a','#28696b'][i]);
  for(let i=0;i<60;i++)box(noise(i)*128,noise(i+16)*60,1+i%5,1,'#bbf9dd12');
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    const a=12+i*13,b=6+j*13;
    line(5,a,16,b,'#53999b');line(16,b,27,a,'#53999b');
    if(j===1&&i===0){
      const u=t%2;
      dot(5+11*u,12+7*(1-Math.abs(1-u)),white);
    }
  }
  for(let i=0;i<3;i++)for(let j=0;j<(i===1?3:2);j++)
    tile(3+11*i,(i===1?4:10)+j*13,5,5,round(t%2)===i?yellow:chalk);
  for(let i=0;i<3;i++){
    const a=12+i*10;
    box(101,a,5,5,chalk);box(102,a+1,3,3,'#18465b');
    box(110,a,12-i*2,2,chalk);box(110,a+4,8,1,'#4c9394');
    if(i<2||happy){line(101,a+1,103,a+3,yellow);line(103,a+3,107,a-2,yellow)}
  }
  box(0,60,128,36,'#9b5455');box(0,62,128,3,'#f3aa68');box(0,68,128,28,'#db855c');
  for(let i=0;i<30;i++)box(noise(i)*128,69+noise(i+25)*27,4+i%12,1,i%2?'#f29e67':'#c57356');
  oval(64,84,57,10,'#914453');
  // Porcelain shell, headphones, and a little LED aerial.
  tile(40,45+y,48,30,ink);tile(43,46+y,42,26,sky);
  box(62,9+y,4,10,ink);box(63,10+y,1,7,sky);
  oval(64,8+y,6,6,ink);oval(64,8+y,4,4,coral);
  oval(64,7+y,3,2,happy?yellow:'#ff9764');box(62,5+y,2,2,white);
  for(const x of [27,87]){
    tile(x,26+y,14,22,ink);tile(x+2,28+y,10,17,coral);
    box(x+4,29+y,6,3,'#ffa15c');box(x+4,41+y,6,3,'#a4384f');
  }
  function shell(x,a,w,h,c){
    tile(x+3,a+y,w-6,h,c);tile(x,a+3+y,w,h-6,c);
  }
  shell(34,14,60,42,ink);shell(36,16,56,38,sky);
  shell(36,16,56,34,white);shell(40,22,48,28,blue);shell(40,23,48,25,ink);
  box(45,25+y,13,1,blue);box(43,27+y,3,1,blue);
  const blink=phase>1.45&&phase<1.64;
  for(const x of [53,75]){
    if(blink)box(x-3,35+y,7,2,sky);
    else if(happy){
      for(let j=-3;j<=3;j++)box(x+j,30+y+Math.abs(j),1,3,'#76ffea');
    }else tile(x-2,31+y,5,9,'#76ffea');
    box(x+(x<64?-7:2),39+y,6,2,'#ff8c88');
  }
  box(62,41+y,5,2,sky);box(60,39+y,2,2,sky);box(67,39+y,2,2,sky);
  // Curved page edges share a fixed spine while the top leaf turns.
  const edge=x=>round(3*cos(x*PI/28));
  for(const d of [-1,1])for(let i=0;i<=39;i++){
    const x=64+i*d,a=edge(i);
    box(x,58+a,1,32,ink);box(x,59+a,1,29,coral);
    if(i<37){box(x,56+a,1,30,'#ba835c');box(x,56+a,1,28,'#edd49d');box(x,56+a,1,25,i<3?'#efdcae':white)}
  }
  box(32,60,13,2,coral);
  for(let i=0;i<3;i++){
    box(32,66+5*i,3,2,'#45a69c');box(37,66+5*i,20-i*3,2,'#879bbb');
  }
  oval(82,67,10,10,'#b4ebc8');oval(82,67,8,8,white);
  for(let i=0;i<round(progress*16);i++){
    const a=66+(i<5?i:10-i);
    box(75+i,a,3,4,'#188477');box(75+i,a,3,2,'#3ac48e');
  }
  if(turn>=0&&turn<1){
    const dir=cos(PI*turn),lift=sin(PI*turn);
    for(let i=0;i<=36;i++){
      const x=64+round(dir*i),a=round(56+edge(i)-lift*i*.6);
      box(x,a,1,26,'#b68463');box(x,a,1,25,dir>0?'#ffe7b1':cream);
      if(dir>0&&i>=11&&i<27){
        const j=i-11;
        box(x,a-edge(i)+10+(j<5?j:10-j),2,3,'#188477');
      }
      if(dir<=0&&i>6&&i<30)for(let j=0;j<3;j++)box(x,a+6+j*5,1,1,'#c6b192');
    }
  }
  for(const x of [19,109]){
    oval(x,64,10,9,ink);oval(x,64,8,7,sky);oval(x,62,8,5,white);
    for(const dx of [-3,2])box(x+dx,64,1,6,blue);
  }
  for(const [x,a,r] of [[15,47,4],[107,49,5],[95,9,2],[35,8,2],[94,76,2]]){
    const h=r+round(sin(5*t+x));
    if(happy)oval(x,a,h+3,h+3,'#ffd65022');
    for(let j=-h;j<=h;j++){
      const w=round((1-Math.abs(j)/h)**4*h);
      box(x-w,a+j,2*w+1,1,yellow);
    }
    box(x-1,a,3,1,white);box(x,a-1,1,3,white);
  }
}

// Drag a note into a little floating editor. Each character depresses a key.
function quicktype(g,t){
  const {box,dot,oval,tile}=pen(g), ink='#342958',shadow='#655598',paper='#fff9e8';
  const plum='#5c49aa',mint='#4edec7',coral='#ff716d',gold='#ffcb68',lilac='#b6aafa';
  const phase=t%6, u=Math.max(0,Math.min(1,phase-.65)),drag=u*u*(3-2*u);
  const beat=(phase-2)*6, n=phase<1.65?18:Math.min(18,Math.max(0,floor(beat)+1));
  // A stepped lilac sky, drifting clouds, and four-point sparkles.
  ['#8478db','#9184e7','#a696ef','#bca4ef','#d8b2ed','#efbfec','#ffcedd','#ffddd4'].forEach((c,i)=>box(0,12*i,128,12,c));
  for(let i=0;i<4;i++){
    const x=(i%2?120:6)+4*sin(t*PI/3+i),y=[52,39,84,77][i];
    for(const [dx,h] of [[-14,9],[0,15],[13,7]]){
      oval(x+dx,y,h+3,h,'#ffedda');oval(x+dx+2,y+4,h+3,h,'#ffd9d9');
    }
    box(x-25,y,52,16,'#ffd9d9');box(x-29,y+13,59,2,'#fff0d9');
  }
  function glint(x,y,r,c=paper){
    box(x-r,y,2*r+1,1,c);box(x,y-r,1,2*r+1,c);
    if(r>2)box(x-1,y-1,3,3,c);
    dot(x,y,gold);
  }
  for(const [x,y] of [[16,14],[39,6],[116,18],[110,42],[8,64],[119,72],[26,89],[86,91]]){
    glint(x,y,2+round(sin(t*PI+x)*1.5));
  }
  // Editor window with a raised title strip and a blinking text caret.
  tile(27,14,79,40,shadow);tile(25,11,79,41,ink);tile(27,13,75,37,paper);
  box(27,14,75,7,lilac);box(27,20,75,1,ink);
  [coral,gold,mint].forEach((c,i)=>tile(30+5*i,15,4,4,c));
  box(57,16,16,2,paper);box(94,17,5,1,plum);
  const letters=[[14,17,17,17,21,18,13],[0,0,17,17,17,17,15],[4,0,12,4,4,4,14],
    [0,0,15,16,16,16,15],[16,16,18,20,24,20,18],[31,4,4,4,4,4,4],
    [0,0,17,17,15,1,14],[0,0,30,17,30,16,16],[0,0,14,17,31,16,15]];
  for(let i=0;i<Math.min(n,9);i++)letters[i].forEach((bits,j)=>{
    for(let k=0;k<5;k++)if(bits&(16>>k))dot(35+i*6+k,26+j,i<5?ink:plum);
  });
  if(n<=9)box(36+6*n,25,2,9,coral);
  let x=35,y=37;
  for(let i=0;i<n-9;i++){
    const w=[8,5,12,6,9,7,10,6,12][i];
    if(i===6){x=35;y=43}
    box(x,y,w,3,[mint,lilac,'#9180d5',gold][i%4]);x+=2+w;
  }
  if(n>9&&(n<18||t%1<.6))box(x,y-1,2,5,coral);
  // Candy keycaps over a deep violet chassis.
  oval(65,85,48,5,'#b170ac69');tile(18,56,92,30,ink);
  tile(20,58,88,26,shadow);tile(20,57,88,24,lilac);box(23,58,82,1,paper);
  const down=beat>=0&&beat<18&&beat%1<.62?[1,7,8,15,19,5,6,10,3,12,17,13,8,2,11,18,14,20][floor(beat)]:-1;
  for(let j=0;j<3;j++)for(let i=0;i<(j===2?5:11);i++){
    const id=j*11+i,hit=id===down,x=25+(j===2?[0,1,2,9,10][i]:i)*7,y=60+j*7;
    const c=id===0?coral:id===20?mint:id===24?gold:id%11===10?'#a99add':paper;
    const w=id===24?48:6;
    tile(x,y,w,7,ink);box(x+1,y+4,w-2,2,plum);
    tile(x,y+(hit?2:0),w,5,hit?coral:c);
    box(x+1,y+(hit?3:1),w-2,1,'#ffffffaf');
    if(hit)glint(x+3,y-2,2);
    else if(w===6)dot(x+2,y+2,shadow);
  }
  // The folded page follows the mouse pointer on an arc.
  if(phase<1.65||phase>=4.4){
    const x=round(11+(phase<1.65?41*drag:-60*Math.max(0,4.95-phase)));
    const y=round(22+2*sin(t*PI)-9*sin(drag*PI));
    tile(x+1,y+2,20,25,shadow);tile(x,y,20,25,ink);
    box(x+1,y+1,18,23,'#ffdd8e');box(x+2,y+2,15,20,'#fff2bc');
    box(x+13,y+1,6,6,ink);
    for(let i=0;i<6;i++){
      box(x+13,y+1+i,6-i,1,gold);
      if(i>1)box(x+20-i,y+1+i,i-1,1,'#ffeab2');
    }
    for(let i=0;i<4;i++)box(x+4,y+5+i*4,[6,11,9,6][i],2,i?shadow:coral);
    const a=x+13,b=y+14;
    for(let j=0;j<13;j++){
      box(a,b+j,j<=9?j+1:14-j,1,ink);
      if(j>1&&j<12)box(a+1,b+j,j<=8?j-1:12-j,1,'#ffffff');
    }
    for(let i=0;i<6;i++){
      box(a+3+floor(i/2),b+9+i,5,1,ink);box(a+4+floor(i/2),b+8+i,3,1,'#ffffff');
    }
  }else if(phase<2.15){
    const r=8+(phase-1.65)*35;
    for(let i=0;i<6;i++)glint(62+round(cos(i*PI/3)*r),33+round(sin(i*PI/3)*r),3,i%2?mint:gold);
  }
}

// A tiny lake painted on graph paper. The pencil adds one heart, cell by cell.
function pixel(g,t){
  const {box,dot,tile}=pen(g);
  const ink='#29335a',ice='#fffcf0',pine='#225472',leaf='#268875',mint='#76d092';
  const pink='#fa5a78',gold='#ffbb4a',sky='#88daf0',teal='#39b6bb',violet='#8f80d5';
  const cell=(i,j,c)=>box(16+4*i,12+4*j,4,4,c);
  box(0,0,128,96,'#fffefa');
  for(let i=0;i<128;i+=4)box(i,0,1,96,i%16?'#eef1f3':'#dce5ef');
  for(let j=0;j<96;j+=4)box(0,j,128,1,j%16?'#eef1f3':'#dce5ef');
  // A stepped sky, a setting sun and the reflection of the mountains.
  const skyRows=['#65b4ee','#71c4f4',sky,'#abefef','#fff0bb','#ffd58d','#ffac7b'];
  for(let j=0;j<14;j++){
    const start=j===0?3:j<3?1:j<10?0:j<12?1:3;
    const end=j===0?20:j<4?22:j<11?24:j<13?23:19;
    box(16+4*start,12+j*4,(end-start)*4,4,skyRows[j]||['#b7f4ee',sky,'#63d5de',teal,'#309faf','#2684ab','#25658a'][j-7]);
  }
  for(const [x,y,w] of [[2,2,4],[7,1,2],[11,3,3],[20,4,3],[13,8,5],[2,8,2],[12,10,3],[17,12,2]])
    box(16+x*4,12+4*y,w*4,4,ice);
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    if(i*i+j*j<7)cell(5+i,5+j,j<0?gold:'#ff885b');
  }
  for(let i=0;i<24;i++){
    const d=Math.abs(i-10),h=d+2;
    for(let j=h;j<=7;j++)cell(i,j,j<=4&&j<=h+1?ice:i<10?'#827dd0':'#5f62af');
    if(i<=6||i>14){
      const a=i<=6?5+floor(i/2):6+round(sin(i*.8));
      for(let j=a;j<=8;j++)cell(i,j,j===a?'#65bf9b':'#36989b');
    }
  }
  for(const [x,y] of [[10,4],[11,4],[12,5]])cell(x,y,'#c3d8ff');
  for(let j=0;j<4;j++){
    const x=4+round(sin(t*PI+j)*1.4);
    cell(x,j+9,j<2?ice:gold);
    if(j!==2)cell(x+1,j+9,ice);
    cell(9+round(2*sin(t*PI/2+j))+j,j+9,'#b1f2dc');
  }
  for(const [x,y,h] of [[1,11,6],[18,11,4],[21,11,6],[23,10,3]]){
    for(let j=0;j<h;j++){
      const r=j<2?0:j<5?1:2;
      for(let i=-r;i<=r;i++)cell(x+i,y+j-h,i<0?leaf:pine);
    }
    cell(x,y,ink);
  }
  for(let i=13;i<24;i++){
    const j=13-floor((i-13)*.36);
    for(let k=j;k<=13;k++)cell(i,k,k===j?mint:k===j+1?leaf:pine);
  }
  // Each row of the heart is drawn in the opposite direction to the last.
  const path=[[14,2],[15,1],[16,1],[15,2],[16,2],[17,2],[18,2],[18,1],[19,1],[19,2],
    [20,2],[20,3],[19,3],[18,3],[17,3],[16,3],[15,3],[14,3],[15,4],[16,4],[17,4],[18,4],[19,4],[18,5],[17,5],[16,5],[17,6]];
  const u=(t+3.65)%6,n=Math.min(path.length,Math.max(0,floor((u-.6)*10)));
  for(let i=0;i<n;i++){
    const [x,y]=path[i];
    cell(x,y,i===3?'#ffe1dc':y>4?'#de3a65':pink);
  }
  for(let i=1;i<24;i++)box(16+i*4,12,1,56,'#ffffff20');
  for(let i=1;i<14;i++)box(16,12+4*i,96,1,'#ffffff20');
  // The swatches stay inside the mobile card's safe area.
  tile(24,73,82,15,'#a9bed2');tile(23,71,82,15,ink);tile(24,72,80,13,ice);
  [ink,violet,sky,teal,mint,gold,'#ff8e54',pink].forEach((c,i)=>{
    const x=28+9*i;
    if(i===7){tile(x-2,73,11,11,ink);tile(x-1,74,9,9,ice)}
    tile(x,75,7,7,c);box(x+1,76,4,1,'#ffffff6b');
  });
  const [x,y]=path[Math.min(n,path.length-1)];
  const lift=Math.max(0,Math.min(1,(u-3.3)*2.8));
  const back=Math.max(0,Math.min(1,u-5)),sweep=back*back*(3-2*back);
  const a=18+4*x+round(8*lift+5*sin(back*PI)-20*sweep);
  const b=14+4*y+round(lift*(4+sin(u*PI)*2)*(1-sweep)-16*sweep);
  // A diagonal pencil with a graphite point, brass ferrule and red eraser.
  for(let j=-16;j<=3;j++)for(let i=0;i<28;i++){
    const v=i/2+j,k=(2*i-j)*.4;
    const edge=Math.min(5,k*.76,29-k);
    if(Math.abs(v)>edge||k>26)continue;
    let c=k<7?'#ffdfae':k<19?gold:k<22?'#c7dfeb':pink;
    if(k<3||k>=25||Math.abs(v)>edge-1.35)c=ink;
    else if(v<-1.4)c=k<19?'#fff1b3':'#fff3dc';
    else if(v>1.4)c=k<19?'#ea7936':k<22?'#7186a7':'#c73756';
    dot(a+i,b+j,c);
  }
  for(const [x,y] of [[10,15],[9,68],[117,51],[113,77],[55,7]]){
    const r=2+round(sin(t*PI+x));
    box(x-r,y,r*2+1,1,violet);box(x,y-r,1,r*2+1,violet);dot(x,y,ice);
  }
}

// ==================== 27 BESPOKE HAND-CRAFTED PIXEL SCENES FOR 唯我学社 ====================
// Tiny universal sparkle helper (no shared background/desk templates!)
function starGlint(box,dot,x,y,r,c='#ffcb52',core='#fffef5'){
  box(x-r,y,r*2+1,1,c);box(x,y-r,1,r*2+1,c);
  if(r>=3)box(x-1,y-1,3,3,c);
  dot(x,y,core);
}

// 01. 山东学子专属版｜转不转都加分 — Festive crimson-gold University Admission Letter rising out of embossed envelope amid fireworks & golden score stars
function shandong_jiafen(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#33132b',gold='#ffcb47',cream='#fff7df';
  ['#5e142f','#7d1836','#a1203d','#c73245','#e6524e','#f78159'].forEach((c,i)=>box(0,i*16,128,16,c));
  // Subtle celebratory starburst rays behind envelope
  for(let a=0;a<12;a++){
    const th=a*PI/6+t*.18;
    line(64,52,64+round(cos(th)*74),52+round(sin(th)*56),'#ffe59922');
  }
  // Floating confetti & rising golden stars
  for(let i=0;i<26;i++){
    const x=(round(noise(i+11)*128)+round(sin(t*1.5+i)*4)+128)%128;
    const y=(round(noise(i+73)*96)-round(t*(8+i%5))+192)%96;
    box(x,y,2,2,['#ffe58f','#ff9ebb','#72efdd','#ffffff'][i%4]);
  }
  // Shadow + open embossed crimson envelope tilted slightly
  oval(64,86,44,6,'#3d0c2188');
  tile(22,44,84,42,ink);tile(24,46,80,38,'#9e182e');
  // Inner admission certificate card rising gently out of envelope!
  const lift=round(sin(t*2)*2.5);
  tile(30,14-lift,68,54,ink);tile(32,16-lift,64,50,'#f2d28b');tile(34,18-lift,60,46,cream);
  // Decorative crimson-gold border on certificate
  box(36,20-lift,56,2,'#c92438');box(36,20-lift,2,42,'#c92438');box(90,20-lift,2,42,'#c92438');
  // Golden laurel emblem & crisp "+10" / score bars on letter
  oval(64,31-lift,10,8,ink);oval(64,31-lift,8,6,'#d93040');oval(64,31-lift,6,4,gold);
  box(62,29-lift,4,4,'#fff7d6');
  // Score bars & golden +10 badge
  box(43,43-lift,16,2,'#8f2438');box(43,48-lift,26,2,'#c97b63');box(43,53-lift,20,2,'#c97b63');
  tile(71,42-lift,15,13,ink);tile(72,43-lift,13,11,'#e63946');
  box(74,47-lift,3,1,cream);box(75,46-lift,1,3,cream);
  box(79,45-lift,1,6,cream);box(81,45-lift,3,6,cream);box(82,46-lift,1,4,'#e63946');
  // Front V-flaps of crimson envelope with gold foil trim & wax medallion
  for(let i=0;i<22;i++){
    box(24,46+i,i*2+2,1,'#b81d35');box(104-i*2-2,46+i,i*2+2,1,'#b81d35');
  }
  for(let i=0;i<24;i++){
    box(24+i*1.6,83-i,80-i*3.2,1,i===23?gold:'#d9263e');
  }
  line(24,46,64,68,gold);line(103,46,64,68,gold);
  oval(64,66,7,7,ink);oval(64,66,6,6,'#e0911b');oval(64,66,4,4,gold);box(62,64,2,2,'#fff9d6');
  for(const [sx,sy,r] of [[16,22,3],[112,24,3],[14,68,2],[114,62,2],[64,7,2]]){
    starGlint(box,dot,sx,sy,r+round(sin(t*4+sx)*.8));
  }
}

// 02. 每日好题｜两道物理自编题 — Macro blueprint mechanical apparatus: coiled brass spring launching red block + swinging brass plumb bob
function daily_physics_2(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#182238',gold='#f5be4f',cream='#fff6dc';
  // Classic deep cyan engineering blueprint background with crisp technical grid
  ['#13314d','#163a59','#1a4366','#1e4d73'].forEach((c,i)=>box(0,i*24,128,24,c));
  for(let x=0;x<128;x+=8)box(x,0,1,96,x%32?'#24567d':'#306b96');
  for(let y=0;y<96;y+=8)box(0,y,128,1,y%32?'#24567d':'#306b96');
  box(3,3,122,90,'#173c5c00');
  box(4,4,120,1,'#7ec4e8aa');box(4,91,120,1,'#7ec4e8aa');box(4,4,1,88,'#7ec4e8aa');box(123,4,1,88,'#7ec4e8aa');
  // Top-left technical chalk force-diagram circle & dotted arc
  for(let a=0;a<32;a++){const r=a*PI/16;dot(96+round(cos(r)*16),24+round(sin(r)*14),'#89d2f588');}
  line(96,24,110,16,'#ffe066');line(96,24,96,38,'#ff7b7b');dot(96,24,'#fff');
  // Heavy machined steel rail across lower section
  tile(8,68,112,12,ink);box(9,69,110,10,'#394f6b');box(10,69,108,3,'#6c88ab');box(10,76,108,2,'#24354a');
  for(let x=14;x<116;x+=12){oval(x,74,2,2,ink);dot(x-1,73,'#a9c6e8');}
  // Left anchor wall + animated coiled brass spring!
  tile(10,36,12,34,ink);box(11,37,10,32,'#546b87');box(12,37,3,30,'#9ab4d4');
  const osc=sin(t*3.2),bx=52+round(osc*15);
  // Draw zig-zag 3D brass coils between x=22 and x=bx
  const coils=7,span=bx-22;
  for(let i=0;i<coils;i++){
    const x1=22+round(i*span/coils),x2=22+round((i+.5)*span/coils),x3=22+round((i+1)*span/coils);
    line(x1,54,x2,44,ink);line(x1+1,54,x2+1,44,gold);
    line(x2,44,x3,64,ink);line(x2+1,44,x3+1,64,'#ffe599');
  }
  // Polished crimson physics mass block with beveled edges + white velocity vector arrow
  oval(bx+11,68,12,3,'#0c1a2b88');
  tile(bx,40,22,28,ink);tile(bx+1,41,20,26,'#c4293d');box(bx+2,41,18,6,'#f25c66');box(bx+2,42,4,22,'#ff9494');
  tile(bx+6,49,10,10,ink);box(bx+7,50,8,8,cream);box(bx+9,53,4,2,'#c4293d');
  // Velocity vector arrow pointing in direction of motion (cos(t*3.2))
  const v=round(cos(t*3.2)*16);
  if(Math.abs(v)>3){
    const ax=bx+11,ay=32;
    line(ax,ay,ax+v,ay,'#ffe066');line(ax,ay+1,ax+v,ay+1,'#ff9f1c');
    const dir=Math.sign(v);
    line(ax+v,ay,ax+v-dir*4,ay-3,'#ffe066');line(ax+v,ay,ax+v-dir*4,ay+3,'#ffe066');
  }
  // Right suspended brass pendulum bob swinging above rail
  box(90,10,24,4,ink);box(91,11,22,2,'#9ab4d4');
  const pa=sin(t*2.4+1)*.45,px=102+round(sin(pa)*34),py=14+round(cos(pa)*34);
  line(102,14,px,py,'#cdeaff');
  oval(px,py,6,6,ink);oval(px,py,5,5,'#d99126');oval(px-1,py-1,3,3,gold);dot(px-2,py-2,'#fff');
}

// 03. 每日好题｜几道数化杂题 — Macro lab boiling flask over glowing Bunsen flame + golden geometric triangle & compass on warm slate
function daily_math_chem(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#231e36',cream='#fff7e0',gold='#ffcb52';
  // Warm twilight amber-slate alchemy/lab backdrop (totally unique from any window!)
  ['#24243e','#2f2d4f','#3d3861','#4d4573','#635582'].forEach((c,i)=>box(0,i*14,128,14,c));
  for(let i=0;i<36;i++)box(noise(i)*128,noise(i+42)*66,2,1,'#ffdca818');
  // Stone lab counter
  box(0,68,128,3,ink);box(0,71,128,25,'#474259');box(0,71,128,3,'#797291');
  for(let x=0;x<128;x+=24)box(x,74,1,22,'#343045');
  // Left: Iron ring stand + Bunsen burner with dancing blue-orange flame heating a round-bottom flask!
  oval(36,86,24,4,'#221c3088');
  tile(14,82,42,5,ink);box(15,83,40,3,'#5c6782');box(16,83,38,1,'#9aa8c7');
  box(19,14,4,69,ink);box(20,15,2,67,'#8392b0');
  box(22,36,16,3,ink);box(23,37,14,1,'#b5c4e0');
  // Bunsen burner + flame
  tile(33,73,8,10,ink);box(34,74,6,8,'#7c8ba8');
  const fl=round(sin(t*8));
  oval(37,65,11,10,'#38bdf822');
  oval(37+fl,67,4,6,'#ff9f1c');oval(37,68,3,5,'#38bdf8');oval(37,69,2,3,'#e0f7ff');
  // Round-bottom glass boiling flask with bubbling emerald elixir
  oval(37,48,15,15,ink);oval(37,48,14,14,'#cdeeff');
  box(32,22,10,14,ink);box(33,23,8,13,'#cdeeff');box(34,23,2,12,'#fff');
  tile(30,20,14,4,ink);box(31,21,12,2,'#9ad5eb');
  // Liquid lower half inside sphere
  for(let j=0;j<=13;j++){
    const hw=round(Math.sqrt(Math.max(0,13*13-j*j)));
    box(37-hw,48+j,hw*2,1,'#14b8a6');
    if(j<3)box(37-hw+2,48+j,hw*2-4,1,'#5eead4');
  }
  box(27,42,3,8,'#ffffff99');dot(29,39,'#fff');
  for(let i=0;i<6;i++){
    const by=58-((round(t*16)+i*8)%42),bx=37+round(sin(t*3+i*2)*5);
    oval(bx,by,2,2,by<36?'#d8f8f5aa':'#ffffff');
  }
  // Right: Tilted glowing golden geometric triangle + brass dividers floating over dark graph pad
  oval(92,84,26,4,'#221c3088');
  tile(68,54,48,30,ink);tile(69,55,46,28,'#263b52');
  for(let x=73;x<113;x+=6)box(x,56,1,26,'#365575');
  for(let y=59;y<82;y+=6)box(70,y,44,1,'#365575');
  // Inscribed circle & shimmering golden right-triangle
  const gy=34+round(sin(t*2)*2);
  oval(92,gy+2,22,18,'#ffcb521c');
  line(74,gy+16,110,gy+16,gold);line(74,gy+16,86,gy-12,gold);line(86,gy-12,110,gy+16,gold);
  line(74,gy+17,110,gy+17,'#ff9f1c');
  oval(88,gy+6,8,8,'#72efdd');oval(88,gy+6,6,6,'#3d3861');
  oval(86,gy-12,3,3,ink);oval(86,gy-12,2,2,'#ff6b8b');
  oval(74,gy+16,3,3,ink);oval(74,gy+16,2,2,'#72efdd');
  oval(110,gy+16,3,3,ink);oval(110,gy+16,2,2,'#ffe066');
  starGlint(box,dot,64,20,2+round(sin(t*3.5)));starGlint(box,dot,116,24,2,'#72efdd');
}

// 04. 数学｜正弦平方差公式 — Sleek candy-retro wave synthesizer console with glowing phosphor display & live interference waves (inspired by quicktype!)
function sine_diff_squares(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#221d42',gold='#ffcb52',mint='#52f2c8',pink='#ff6699',cyan='#4cc9f0';
  // Dreamy twilight-mint stepped sky + floating sparkles
  ['#1d2452','#28336e','#37478a','#4d62a8','#6b83c4','#94abd9'].forEach((c,i)=>box(0,i*16,128,16,c));
  for(let i=0;i<24;i++){
    const x=round(noise(i)*128),y=round(noise(i+51)*92);
    dot(x,y,sin(t*2.5+i)>.3?'#fff6cc':'#a8c4ff88');
  }
  // Shadow + chunky retro cream-and-indigo synth unit centered heroically
  oval(64,86,52,6,'#181b4088');
  tile(12,12,104,74,ink);tile(14,14,100,70,'#6979a8');tile(14,13,100,66,'#dce5f5');
  box(16,14,96,2,'#ffffff');box(14,76,100,3,'#9aa8cc');
  // Top recessed dark glass phosphor wave screen
  tile(18,18,92,40,ink);tile(20,20,88,36,'#0d1f33');tile(21,21,86,34,'#122b42');
  for(let y=22;y<54;y+=2)box(21,y,86,1,'#09182644');
  for(let x=28;x<104;x+=12)box(x,21,1,34,'#25577055');
  line(21,38,106,38,'#3a7d96');
  // Glowing sin(a), sin(b), and golden sin^2(a)-sin^2(b) beat wave
  for(let x=22;x<105;x++){
    const a=(x-22)*.11+t*2.4;
    dot(x,38-round(sin(a)*13),cyan);
    dot(x,38-round(sin(a*.5)*11),pink);
    const sq=sin(a)*sin(a)-sin(a*.5)*sin(a*.5);
    box(x,38-round(sq*13),1,2,gold);
  }
  // Glass corner reflection streak
  for(let i=0;i<10;i++)box(22+i,21,1,10-i,'#b5f4ff33');
  // Tactile synth bottom panel: 3 glowing rotary knobs + 5 illuminated slider bars
  for(let i=0;i<3;i++){
    const kx=28+i*18,ky=69,ang=t*(1.4+i*.6)+i;
    oval(kx,ky,7,7,ink);oval(kx,ky,6,6,'#4d5b82');oval(kx,ky-1,5,5,'#8798bd');
    line(kx,ky,kx+round(cos(ang)*4),ky+round(sin(ang)*4),[cyan,pink,gold][i]);
    dot(kx,ky,'#fff');
  }
  // Animated mini LED VU / slider pills on right
  [cyan,mint,gold,pink,mint].forEach((c,i)=>{
    const sx=77+i*6,h=4+round((sin(t*3.2+i*1.1)+1)*5);
    box(sx,62,4,13,ink);box(sx+1,63,2,11,'#273252');
    box(sx+1,74-h,2,h,c);
  });
  starGlint(box,dot,8,16,2+round(sin(t*3)),'#fff6cc');
  starGlint(box,dot,120,22,2+round(cos(t*3.4)),cyan);
}

// 05. 唯我诗社｜二十四节气杂诗 — Traditional circular Chinese silk fan (团扇) framing a poetic river-and-seasons ink landscape with swaying silk tassel
function solar_terms_poems(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#2a2036',gold='#e8b85a',cream='#fdf5e0';
  // Soft warm celadon-silk backdrop with subtle woven texture
  ['#dbe8e1','#e6efe8','#eff5ee','#f7f9f2'].forEach((c,i)=>box(0,i*24,128,24,c));
  for(let y=0;y<96;y+=4)box(0,y,128,1,'#c6d8cf44');
  // Bamboo wooden fan handle & swaying crimson-gold silk tassel at bottom
  box(62,78,5,18,ink);box(63,78,3,18,'#b57343');box(64,78,1,18,'#f2be7e');
  const sw=round(sin(t*2)*3);
  line(64,88,64+sw,95,'#d62828');line(65,88,66+sw,95,'#ffcb52');
  oval(64,86,3,3,ink);oval(64,86,2,2,'#d62828');
  // Cast shadow + circular silk fan rim (center 64,44, radius 37)
  oval(66,46,38,37,'#8aa69e55');
  oval(64,44,38,37,ink);oval(64,44,36,35,'#c9964c');oval(64,44,34,33,cream);
  // Clip painting strictly inside the circular silk fan (r <= 33)!
  const inFan=(x,y)=>((x-64)*(x-64)+(y-44)*(y-44))<=33*33;
  const fdot=(x,y,c)=>{if(inFan(x,y))dot(x,y,c);};
  for(let y=11;y<=77;y++)for(let x=31;x<=97;x++){
    if(!inFan(x,y))continue;
    const ny=(y-11)/66;
    // Soft dawn sky -> misty jade mountains -> shimmering river inside the round fan
    if(ny<.48)dot(x,y,ny<.16?'#f6cbd4':ny<.32?'#fce4d2':'#fff4de');
    else if(ny<.68){
      const m=44+round(sin((x-31)*.09)*6+cos((x-31)*.18)*3);
      dot(x,y,y<m?'#fff4de':y<m+4?'#7da39e':'#4b7375');
    }else{
      dot(x,y,(y%3===0&&((x+round(t*4))%11<4))?'#fff6deaa':'#80b8b5');
    }
  }
  // Golden sun / moon disc inside fan
  oval(78,24,6,6,'#f26b5e');oval(78,24,4,4,'#ffab8a');
  // Left gnarled spring cherry branch overhanging into fan
  line(34,42,50,30,'#4f2d38');line(42,36,48,22,'#4f2d38');
  for(const [bx,by] of [[44,27],[50,30],[48,22],[39,34],[54,26]]){
    for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(dx*dx+dy*dy<=9)fdot(bx+dx,by+dy,dx+dy<0?'#ffd1dc':'#ff7aa2');
  }
  // Tiny traditional red pavilion perched on right mountain cliff inside fan
  box(74,44,10,9,ink);box(75,45,8,7,'#b8293d');box(77,47,4,4,'#ffe496');
  for(let i=0;i<6;i++)box(79-i-2,39+i,i*2+4,1,'#3a2338');
  // Tiny wooden boat gliding gently across river
  const boatX=54+round(sin(t*1.1)*6);
  box(boatX-6,65,12,2,ink);box(boatX-5,64,10,2,'#9c563c');box(boatX-1,60,3,4,cream);
  // Floating cherry petals & tiny vermilion seal outside fan
  for(let i=0;i<8;i++){
    const px=22+(i*14+round(t*6))%84,py=10+(i*11+round(t*8))%72;
    dot(px,py,'#ff8fab');
  }
  tile(106,16,12,12,ink);box(107,17,10,10,'#c1121f');box(109,19,6,6,cream);box(111,21,2,2,'#c1121f');
  starGlint(box,dot,16,24,2+round(sin(t*3)),'#e8b85a');
}

// 06. 中考加油！ — Radiant sunrise "鱼跃龙门" crimson archway over sparkling golden sea waves with leaping golden koi & rising cranes
function zhongkao_jiayou(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#2b1633',gold='#ffd15c',red='#d92b3f',cream='#fff8dc';
  ['#2a1e4d','#542d61','#8f4166','#cc5c5a','#f28c59','#ffc266','#fff0a6'].forEach((c,i)=>box(0,i*9,128,9,c));
  // Huge hopeful sunrise disc on horizon
  oval(64,62,28,22,'#fff3b044');oval(64,62,20,16,'#ffe484aa');oval(64,62,13,11,cream);
  // Sparkling golden sunrise sea waves
  ['#c44b55','#9e324c','#732245','#4d173b'].forEach((c,i)=>box(0,63+i*9,128,9,c));
  for(let j=0;j<10;j++){
    const wy=65+j*3,w=26-j*2+round(sin(t*3+j)*4);
    box(64-w,wy,w*2,1,j%2?'#ffe68caa':'#ff9f6688');
  }
  // Ornate Crimson Dragon Gate (龙门) archway standing proudly in the sea!
  for(const px of [30,90]){
    tile(px,30,8,44,ink);box(px+1,31,6,42,red);box(px+2,31,2,42,'#ff7582');
    box(px-2,70,12,4,ink);box(px-1,71,10,2,'#e8d5b7');
  }
  // Double upturned crimson-and-gold arch beams
  tile(20,24,88,8,ink);box(21,25,86,6,red);box(22,25,84,2,'#ff808b');
  tile(14,16,100,9,ink);box(15,17,98,7,'#3c1f3b');box(16,18,96,3,'#ffba49');box(16,21,96,2,red);
  box(11,13,6,5,ink);box(12,14,4,3,gold);box(111,13,6,5,ink);box(112,14,4,3,gold);
  // Center golden plaque on archway
  tile(52,20,24,13,ink);tile(53,21,22,11,'#a8192e');box(55,23,18,7,gold);box(57,25,14,3,'#fff7d1');
  // Leaping golden koi soaring RIGHT THROUGH the gate!
  const ph=(t*1.6)%3.2,u=Math.min(1,ph/2.2);
  const kx=36+round(u*56),ky=66-round(sin(u*PI)*24);
  if(ph<2.3){
    oval(kx,ky,11,6,ink);oval(kx,ky,9,4,'#ff942e');oval(kx-1,ky-1,6,2,gold);dot(kx+5,ky-1,ink);
    box(kx-13,ky-3,5,6,'#ff5e3a');
  }
  // White sea foam splashes at pillar bases
  for(let x=0;x<128;x+=8)oval(x,74+round(sin(t*3+x*.3)*1.5),5,2,'#fff3cc88');
  // Rising paper cranes / glints in golden sky
  for(let i=0;i<4;i++){
    const bx=(16+i*32+round(t*8))%128,by=10+i%2*7+round(sin(t*4+i)*2);
    line(bx-3,by-round(sin(t*6+i)),bx,by+1,cream);line(bx,by+1,bx+3,by-round(sin(t*6+i)),cream);
  }
  starGlint(box,dot,64,10,2+round(sin(t*4)));
}

// 07. 官方读者交流群 — Cozy starlit midnight campfire circle in a pine clearing, crackling fire, 4 tiny friends chatting with glowing speech bubbles
function reader_group(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#1a172e',gold='#ffcb47',cream='#fff7df';
  ['#091129','#0f1c3d','#172a54','#20396b'].forEach((c,i)=>box(0,i*14,128,14,c));
  for(let i=0;i<44;i++){
    const sx=round(noise(i)*128),sy=round(noise(i+31)*44);
    dot(sx,sy,sin(t*2.4+i)>.3?cream:'#6b8cb8');
  }
  // Layered dark pine silhouettes framing the clearing
  for(let x=0;x<128;x+=9){
    if(x>36&&x<88)continue;
    const h=18+round(noise(x)*14);
    for(let k=0;k<h;k++){const r=floor(k*.26+k%4*.3);box(x-r,58-h+k,r*2+1,1,'#10263b');}
  }
  // Warm firelit grassy meadow clearing
  box(0,56,128,40,'#1c383d');
  oval(64,76,46,16,'#3d453b');oval(64,76,32,11,'#694e38');oval(64,76,20,7,'#a66332');
  // Crackling pixel campfire in center with stones & logs
  line(54,79,74,73,'#5c3128');line(54,73,74,79,'#7d4330');
  for(let a=0;a<8;a++){
    const rx=64+round(cos(a*PI/4)*11),ry=77+round(sin(a*PI/4)*4);
    oval(rx,ry,3,2,ink);oval(rx,ry,2,1,'#7d8a9e');
  }
  const fl=round(sin(t*9)*1.5);
  oval(64,68,14,12,'#ff942e2a');
  oval(64+fl,68,6,9,'#ef473a');oval(64-fl,69,4,7,'#ff9f1c');oval(64,71,3,4,'#fff4b8');
  // Rising glowing orange embers
  for(let i=0;i<8;i++){
    const ey=64-((round(t*14)+i*9)%42),ex=64+round(sin(t*3+i*2)*9);
    dot(ex,ey,ey<42?'#ff7b54aa':'#ffdf6b');
  }
  // 4 cute chibi classmates sitting on logs around the fire with warm firelight rim glow!
  const friends=[[22,68,'#3a2747','#5b8def',1],[42,60,'#7a3b32','#f0657d',1],[86,60,'#2b4159','#38c49b',-1],[106,68,'#4f355e','#f7b743',-1]];
  for(const [fx,fy,hair,coat,dir] of friends){
    oval(fx,fy+12,9,3,'#0e1f2688');
    tile(fx-6,fy+3,12,9,ink);box(fx-5,fy+4,10,7,coat);
    box(fx+(dir>0?3:-5),fy+4,2,7,'#ffd98a88'); // warm campfire rim light!
    oval(fx,fy-3,7,6,ink);oval(fx,fy-3,6,5,'#ffe0c2');
    oval(fx,fy-6,7,4,ink);oval(fx,fy-6,6,3,hair);
    box(fx-6,fy-6,2,5,hair);box(fx+4,fy-6,2,5,hair);
    dot(fx-2,fy-2,ink);dot(fx+2,fy-2,ink);
    dot(fx-4,fy,'#ff9494');dot(fx+4,fy,'#ff9494');
    dot(fx,fy+1,'#c95c68');
  }
  // Cozy glowing chat bubbles popping above friends
  const b1=32+round(sin(t*2.4)*2),b2=28+round(cos(t*2.4)*2);
  tile(12,b1,24,14,ink);tile(13,b1+1,22,12,cream);
  box(17,b1+5,14,2,'#4268ea');box(17,b1+9,9,1,'#8aa5f5');
  tile(88,b2,26,15,ink);tile(89,b2+1,24,13,'#e3f9ef');
  box(94,b2+5,2,2,'#ef476f');box(97,b2+5,2,2,'#ef476f');box(93,b2+7,7,2,'#ef476f');box(95,b2+9,3,2,'#ef476f');
  box(103,b2+6,8,2,'#087b61');box(103,b2+10,6,1,'#52b788');
}

// 08. 唯我学社祝您在新年里金榜题名 — Magnificent imperial vermilion-and-gold "金榜" scroll unrolling with swirling gold clouds & palace fireworks
function newyear_blessing_2023(g,t){
  const {box,dot,oval,tile}=pen(g),ink='#2e0c1d',gold='#ffcf4d',cream='#fff5cf';
  ['#4a0b1e','#661026','#85162f','#a61e36'].forEach((c,i)=>box(0,i*24,128,24,c));
  // Swirling decorative golden auspicious clouds (祥云) drifting gently
  for(const [cx,cy,s] of [[18,18,1],[110,22,-1],[16,74,1],[112,72,-1]]){
    const x=cx+round(sin(t*1.2+cy)*3);
    oval(x,cy,12,5,'#ffcf4d33');oval(x+s*5,cy-2,7,4,'#ffcf4d55');box(x-12,cy+2,24,2,'#ffcf4d44');
  }
  // Ornate imperial horizontal scroll unrolling gracefully in center!
  const unroll=26+round((sin(t*.9)+1)*12);
  const lx=64-unroll,rx=64+unroll;
  oval(64,74,unroll+8,6,'#24061288');
  // Unrolled silk brocade & golden cream interior
  tile(lx,22,unroll*2,50,ink);box(lx+1,23,unroll*2-2,48,'#d99326');
  box(lx+3,26,unroll*2-6,42,'#b81d2c');box(lx+6,29,unroll*2-12,36,cream);
  // Subtle golden inner border + 4 bold vermilion-gold brush calligraphy glyphs
  box(lx+8,31,unroll*2-16,1,'#d99326');box(lx+8,62,unroll*2-16,1,'#d99326');
  for(let i=0;i<4;i++){
    const gx=38+i*15;
    if(gx>lx+10&&gx+10<rx-10){
      tile(gx,37,10,18,'#f2d599');
      box(gx+2,39,6,2,'#8c1426');box(gx+4,39,2,14,'#8c1426');
      box(gx+1,45,8,2,'#8c1426');box(gx+2,51,6,2,'#8c1426');
    }
  }
  // Ornate jade-and-gold scroll rollers on both ends
  for(const ex of [lx-5,rx-1]){
    tile(ex,17,7,60,ink);box(ex+1,18,5,58,'#b87328');box(ex+2,18,2,58,gold);
    tile(ex-1,14,9,5,ink);box(ex,15,7,3,'#38b295');box(ex+1,15,3,1,'#9ff2d8');
    tile(ex-1,75,9,5,ink);box(ex,76,7,3,'#38b295');
  }
  // Rising golden sparks
  for(let i=0;i<20;i++){
    const x=round(noise(i)*128),y=(round(noise(i+60)*96)-round(t*10)+192)%96;
    dot(x,y,i%2?gold:cream);
  }
  starGlint(box,dot,64,12,3+round(sin(t*3.5)));
}

// 09. 数学｜2023年1月宁波九校高一期末较难题 — Top-down macro architect drafting mat, angled exam sheet, mechanical pencil actively plotting a golden curve
function ningbo_math_2023(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#16242b',gold='#ffcb52',cream='#fffef4';
  // Deep teal architectural cutting mat (top-down perspective, totally unique!)
  box(0,0,128,96,'#184a54');
  for(let x=0;x<128;x+=8)box(x,0,1,96,x%32?'#1f5c68':'#2c7885');
  for(let y=0;y<96;y+=8)box(0,y,128,1,y%32?'#1f5c68':'#2c7885');
  // Subtle ruler ticks along top & left of cutting mat
  for(let x=4;x<124;x+=4)box(x,2,1,x%16===0?4:2,'#7fd8e688');
  for(let y=4;y<92;y+=4)box(2,y,y%16===0?4:2,1,'#7fd8e688');
  // Crisp cream draft paper sheet resting squarely on cutting mat
  tile(18,14,82,70,'#0e3038');tile(16,12,82,70,ink);tile(17,13,80,68,cream);
  for(let x=24;x<94;x+=8)box(x,14,1,66,'#dcebf5');
  for(let y=20;y<80;y+=8)box(18,y,78,1,'#dcebf5');
  // Coordinate axes + glowing blue asymptote & animated cubic/hyperbola curve drawn live!
  line(22,56,92,56,'#3a506b');line(52,18,52,76,'#3a506b');
  for(let x=24;x<90;x+=4)dot(x,76-(x-24)*.6,'#94a3b8');
  const prog=Math.min(64,round(((t+2.2)%5)*18));
  let lx=24,ly=68;
  for(let i=0;i<=prog;i++){
    const x=24+i,u=(i-30)/16;
    const y=Math.max(17,Math.min(76,round(50-(u*u*u-1.5*u)*12)));
    box(x,y,2,2,'#3457d5');
    if(i===15||i===45){oval(x,y,3,3,ink);oval(x,y,2,2,'#ef476f');}
    lx=x;ly=y;
  }
  // Mechanical silver-and-cobalt drafting pencil tracking the curve tip!
  for(let k=0;k<30;k++){
    const px=lx+k,py=ly-k;
    if(px>127||py<0)break;
    const c=k<5?'#d8e2ec':k<10?'#ffcb52':k<25?'#3457d5':'#ef476f';
    box(px-1,py-1,4,4,ink);box(px,py,2,2,c);
    if(k>10&&k<24)dot(px,py,'#8fb3ff');
  }
  // Clear acrylic triangular protractor resting in bottom-right corner
  for(let j=0;j<28;j++)box(92+j,86-j,28-j,1,'#a8f0ff55');
  line(92,86,120,86,'#dffaff');line(120,58,120,86,'#dffaff');line(92,86,120,58,'#dffaff');
  starGlint(box,dot,lx-2,ly-4,2,'#ffcb52');
}

// 10. 唯我学社新年贺图#1 — Cute pixel jade bunny artist in red beret painting a glowing festive poster on a wooden easel!
function newyear_art_1(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#2a1d38',gold='#ffcb47',cream='#fff7e0';
  // Cozy warm sunset studio backdrop (no generic desk/window!)
  ['#4e2a5c','#763868','#a84d6c','#db726c','#f7a372','#ffd89c'].forEach((c,i)=>box(0,i*14,128,14,c));
  box(0,74,128,22,'#703b48');box(0,74,128,2,'#f2a974');
  // Wooden artist's A-frame easel on right holding a bright red-gold New Year poster!
  oval(88,88,26,4,'#47213088');
  line(74,86,86,14,ink);line(75,86,87,14,'#b86d46');
  line(102,86,90,14,ink);line(101,86,89,14,'#b86d46');
  box(87,12,4,72,ink);box(88,13,2,70,'#9e5538');
  // Canvas on easel
  tile(62,20,50,46,ink);tile(64,22,46,42,'#d62839');box(66,24,42,38,'#e83f4f');
  // Painted mini golden sun, clouds & blossom inside poster
  oval(87,38,10,10,gold);oval(87,38,7,7,'#fff4b8');
  oval(74,48,8,4,'#ffd180');oval(98,46,7,4,'#ffd180');
  box(60,64,54,5,ink);box(61,65,52,3,'#d48a59');box(62,65,50,1,'#ffe0a3');
  // Adorable jade bunny artist on left wearing a red beret & scarf, painting!
  const bob=round(sin(t*3)*1.5);
  oval(34,86,18,4,'#47213088');
  // Bunny ears (one peeking upright, one tucked under red beret)
  oval(27,26+bob,4,11,ink);oval(27,26+bob,3,10,'#e6f2fa');oval(27,27+bob,1,7,'#ff9ebb');
  oval(38,26+bob,4,11,ink);oval(38,26+bob,3,10,'#e6f2fa');oval(38,27+bob,1,7,'#ff9ebb');
  // Body & head
  oval(34,68+bob,14,15,ink);oval(34,68+bob,13,14,'#d9eaf7');oval(33,66+bob,11,12,'#fffef8');
  oval(34,47+bob,13,11,ink);oval(34,47+bob,12,10,'#d9eaf7');oval(33,45+bob,10,8,'#fffef8');
  // Cute red beret tilted on head
  oval(32,36+bob,12,5,ink);oval(32,36+bob,11,4,'#c92438');oval(30,35+bob,7,2,'#ff6b7d');
  box(31,30+bob,2,3,ink);
  // Eyes, rosy cheeks & scarf
  oval(29,47+bob,2,3,ink);dot(28,46+bob,'#fff');
  oval(40,47+bob,2,3,ink);dot(39,46+bob,'#fff');
  oval(25,51+bob,3,2,'#ff8fab');oval(43,51+bob,3,2,'#ff8fab');
  tile(23,56+bob,22,5,ink);box(24,57+bob,20,3,'#e63946');box(25,57+bob,18,1,gold);
  // Bunny paw holding paintbrush moving across canvas!
  const px=58+round(sin(t*4)*5),py=48+round(cos(t*4)*4);
  line(46,60+bob,px,py,ink);line(46,59+bob,px,py-1,'#e6a15c');
  oval(px+2,py-1,3,2,ink);oval(px+2,py-1,2,1,gold);
  // Floating plum petals & glints
  for(let i=0;i<10;i++)dot((i*13+round(t*7))%128,(i*17+round(t*9))%76,'#ffd1dc');
  starGlint(box,dot,px+5,py-5,2+round(sin(t*5)));
}

// 11. 几项面向读者的调查 — Whimsical candy-mint pixel feedback ballot box with folding ballots dropping in & 5 golden rating stars lighting up!
function reader_surveys(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#282347',gold='#ffcb52',cream='#fffaf0';
  // Soft peach-lavender pastel polka-dot studio background
  ['#ffe3dc','#ffece3','#fff5eb','#fffaf2'].forEach((c,i)=>box(0,i*24,128,24,c));
  for(let y=8;y<96;y+=16)for(let x=8;x<128;x+=16)oval(x+(y%32?8:0),y,2,2,'#f7c5c055');
  // 5 crisp pointed golden rating stars arching across top, lighting up one by one!
  const lit=3+floor((t*1.4)%3);
  function drawStar(cx,cy,on){
    const c=on?gold:'#cbd5e1',hi=on?'#fff7c4':'#e2e8f0';
    if(on)oval(cx,cy,8,8,'#ffcb5230');
    [0,1,1,5,4,3,3].forEach((r,i)=>{
      box(cx-r-1,cy-5+i,r*2+3,1,ink);box(cx-r,cy-5+i,r*2+1,1,c);
    });
    for(let i=0;i<3;i++){
      box(cx-4,cy+2+i,4-i,1,ink);box(cx-3,cy+2+i,3-i,1,c);
      box(cx+1+i,cy+2+i,4-i,1,ink);box(cx+1+i,cy+2+i,3-i,1,c);
    }
    box(cx,cy-3,1,4,hi);box(cx-2,cy-1,5,1,hi);
  }
  for(let i=0;i<5;i++)drawStar(22+i*21,15+Math.abs(2-i)*2,i<lit);
  // Charming candy-mint ballot & opinion box in center-bottom
  oval(64,87,38,6,'#d49b9466');
  tile(28,46,72,41,ink);tile(30,48,68,37,'#26998a');tile(30,47,68,33,'#4fd1be');
  box(32,48,64,3,'#9cf5e6');box(30,79,68,5,'#1e7a70');
  // Top slanted bevel + dark mail slot
  tile(26,40,76,12,ink);tile(28,42,72,8,'#7ae8d8');box(30,42,68,2,'#d4fff8');
  tile(44,44,40,4,ink);
  // Animated colorful paper ballot always clearly sliding into the slot!
  const drop=(t*.9)%2,dy=24+round(drop*9);
  const h=Math.max(8,45-dy);
  tile(52,dy,24,h,ink);box(53,dy+1,22,h-2,cream);
  if(h>10){box(56,dy+4,12,2,'#ff6b8b');box(56,dy+8,15,1,'#7d91b5');}
  // Cute mini heart-meter & bar display on front of ballot box
  tile(38,54,52,20,ink);tile(39,55,50,18,cream);
  const cols=['#ff6b8b','#ffcb52','#4cc9f0','#7c5cff'];
  [10,14,11,15].forEach((mh,i)=>{
    const h=round(mh*(.75+.25*sin(t*2.4+i)));
    box(44+i*11,71-h,7,h,ink);box(45+i*11,72-h,5,h-1,cols[i]);
  });
  starGlint(box,dot,16,46,2+round(sin(t*3)),'#ff6b8b');
  starGlint(box,dot,112,50,2+round(cos(t*3.2)),'#4cc9f0');
}

// 12. 欢迎向唯我学社投稿！ — Fluffy white carrier pigeon with crimson mail satchel flying through rosy sunset clouds with a sealed manuscript!
function call_for_submissions(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#2b2042',gold='#ffcb52',cream='#fff7e0';
  // Sweeping golden-coral sunset sky with layered drifting cumulus clouds
  ['#4e6eb8','#6f90d4','#95b0e6','#c7c2eb','#f5c6d6','#ffd6b3','#ffe9bd'].forEach((c,i)=>box(0,i*14,128,14,c));
  for(let i=0;i<5;i++){
    const cx=((i*41-round(t*10))%176+176)%176-24,cy=16+i%3*24;
    oval(cx,cy,18,8,'#fff4e3');oval(cx+10,cy+2,14,7,'#ffd9cc');oval(cx-10,cy+3,12,6,'#ffe6d6');
  }
  // Tiny sparkles & wind speed lines
  for(let i=0;i<6;i++){
    const wx=((i*33-round(t*28))%148+148)%148-10,wy=12+i*14;
    box(wx,wy,10,1,'#ffffff88');
  }
  // Hero fluffy white pixel carrier dove gliding gracefully in center!
  const dy=round(sin(t*3.6)*3),flap=round(sin(t*7.2)*10);
  // Far wing behind body
  oval(58,34+dy-round(flap*.6),16,7,ink);oval(58,34+dy-round(flap*.6),15,6,'#d8e6f5');
  // Tail feathers fanning out left
  for(let j=-4;j<=4;j+=2){line(30,52+dy+j,46,50+dy,ink);line(31,52+dy+j,46,50+dy,'#e8f1fa');}
  // Plump shaded dove body & head
  oval(62,50+dy,22,13,ink);oval(62,50+dy,21,12,'#dce8f5');oval(60,48+dy,18,9,'#ffffff');
  oval(82,40+dy,11,10,ink);oval(82,40+dy,10,9,'#e3eef7');oval(81,38+dy,8,7,'#ffffff');
  // Bright eye, rosy cheek & golden beak
  oval(86,39+dy,2,2,ink);dot(85,38+dy,'#fff');
  oval(83,43+dy,2,1,'#ff9ebb');
  box(91,39+dy,6,4,ink);box(92,40+dy,4,2,gold);
  // Crimson leather postman satchel strap across dove's chest
  line(66,42+dy,56,58+dy,'#7a1c2e');line(67,42+dy,57,58+dy,'#d62839');
  tile(52,55+dy,16,13,ink);box(53,56+dy,14,11,'#c41e3a');box(54,56+dy,12,4,'#f04a5a');box(59,59+dy,3,3,gold);
  // Sealed cream manuscript envelope held in beak / talons
  tile(88,45+dy,24,16,ink);tile(89,46+dy,22,14,cream);
  line(90,47+dy,100,54+dy,'#c9ab84');line(109,47+dy,100,54+dy,'#c9ab84');
  oval(100,53+dy,3,3,ink);oval(100,53+dy,2,2,'#e63946');
  // Front wing flapping smoothly
  oval(58,46+dy+round(flap*.8),17,8,ink);oval(58,46+dy+round(flap*.8),16,7,'#ffffff');
  oval(56,48+dy+round(flap*.8),12,4,'#d8e6f5');
  starGlint(box,dot,22,26,2+round(sin(t*4)));starGlint(box,dot,114,34,2+round(cos(t*4)));
}

// 13. 历史文章合集 — Antique warm oak library card-catalog cabinet (close-up!) with one glowing brass drawer sliding out to reveal colorful tabs
function history_collection(g,t){
  const {box,dot,oval,tile}=pen(g),ink='#2b1721',gold='#ffcf59',cream='#fff6dc';
  // Rich mahogany cabinet body filling the entire frame!
  box(0,0,128,96,'#54282b');
  box(0,0,128,5,ink);box(0,5,128,3,'#c4784d');box(0,8,128,2,'#ffcb85');
  box(0,90,128,6,ink);box(0,91,128,2,'#8f4a38');
  // 3 rows x 3 cols of ornate dark-outlined catalog drawers with brass label plates & pulls
  const active=(floor(t*.6))%3; // cycles middle-row drawer gently
  const openPull=round((sin(t*1.8)+1)*5);
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    const dx=6+c*39,dy=13+r*25;
    if(r===1&&c===1)continue; // draw hero open drawer last on top!
    tile(dx,dy,37,22,ink);box(dx+1,dy+1,35,20,'#8c483a');box(dx+2,dy+2,33,18,'#b36348');
    box(dx+2,dy+2,33,2,'#e89c68');box(dx+2,dy+18,33,2,'#6e342c');
    // Brass label frame + semicircular brass handle
    tile(dx+10,dy+4,17,7,ink);box(dx+11,dy+5,15,5,gold);box(dx+12,dy+6,13,3,cream);
    box(dx+14,dy+7,9,1,'#7d5347');
    tile(dx+14,dy+13,9,5,ink);box(dx+15,dy+14,7,3,'#e09c38');box(dx+16,dy+14,5,1,'#fff2a8');
  }
  // Center hero drawer sliding open toward viewer revealing rainbow subject tabs!
  const dx=45,dy=38;
  tile(dx,dy,37,22,ink);box(dx+1,dy+1,35,20,'#2e131c'); // dark recess
  const oy=dy+openPull;
  // Side wooden walls of pulled drawer
  box(dx+1,dy+4,3,oy-dy+16,ink);box(dx+2,dy+5,2,oy-dy+14,'#d9905b');
  box(dx+33,dy+4,3,oy-dy+16,ink);box(dx+33,dy+5,2,oy-dy+14,'#d9905b');
  // Colorful subject index cards fanning inside drawer (物理/化学/数学/地理/语文)
  const tabs=['#4cc9f0','#ff6b8b','#52b788','#ffcb52','#9d4edd'];
  for(let i=0;i<5;i++){
    const cy=dy+5+i*3;
    if(cy<oy+6){
      tile(dx+4,cy,29,12,ink);box(dx+5,cy+1,27,10,cream);
      box(dx+6+i*5,cy-2,6,3,ink);box(dx+7+i*5,cy-1,4,2,tabs[i]);
    }
  }
  // Pulled front face of hero drawer with glowing golden aura
  tile(dx-1,oy+4,39,22,ink);box(dx,oy+5,37,20,'#a85640');box(dx+1,oy+6,35,18,'#d47d55');
  box(dx+1,oy+6,35,2,'#ffc885');
  tile(dx+10,oy+9,17,7,ink);box(dx+11,oy+10,15,5,gold);box(dx+12,oy+11,13,3,cream);
  tile(dx+14,oy+18,9,5,ink);box(dx+15,oy+19,7,3,gold);
  starGlint(box,dot,64,dy+2,2+round(sin(t*3.5)));
  starGlint(box,dot,24,20,2);starGlint(box,dot,106,76,2);
}

// 14. 地理｜高中地理二三事 — Floating isometric Earth biome diorama cube: snowy peak, animated waterfall, pine woods, tectonic crust & ocean!
function geography_notes(g,t){
  const {box,dot,line,oval}=pen(g),ink='#1c2640',cream='#fff8e3';
  // Bright airy atmospheric sky with tiny distant drifting clouds
  ['#4e95db','#6cb2eb','#93ccf5','#bfe4fa','#e3f4fc','#f7fbff'].forEach((c,i)=>box(0,i*16,128,16,c));
  for(let i=0;i<4;i++){
    const cx=((i*40+round(t*6))%164)-18,cy=10+i%2*12;
    oval(cx,cy,12,4,'#ffffffcc');oval(cx+7,cy-1,8,4,'#ffffff');
  }
  // Tiny radiant golden sun orbiting in top-left sky
  oval(22,18,9,9,'#ffe88544');oval(22,18,6,6,'#ffcb47');oval(21,17,4,4,'#fff7c4');
  // Floating isometric Earth biome block hovering gently!
  const bob=round(sin(t*1.8)*2);
  oval(64,89,30,4,'#7ba8c755');
  // Draw layered isometric diamond (cx=64, top y=34+bob, halfW=44, halfH=22)
  const cy=52+bob,hw=44,hh=21;
  // Left tectonic rock face (brown soil -> ochre sandstone -> deep bedrock)
  for(let i=0;i<=hw;i++){
    const x=64-hw+i,topY=cy+round(i*hh/hw);
    box(x,topY,1,20,'#5e3c3c');
    box(x,topY,1,12,'#8f5747');
    box(x,topY,1,5,'#3d8c65');
    if(i===0||i===hw)box(x,topY,1,21,ink);
    dot(x,topY+20,ink);
  }
  // Right face (emerald turf + deep turquoise ocean cross-section!)
  for(let i=0;i<=hw;i++){
    const x=64+i,topY=cy+hh-round(i*hh/hw);
    const sea=i<20;
    box(x,topY,1,20,sea?'#16658c':'#452b32');
    box(x,topY,1,12,sea?'#2395b8':'#6e433a');
    box(x,topY,1,4,sea?'#52d4e8':'#2c6e52');
    if(i===hw)box(x,topY,1,21,ink);
    dot(x,topY+20,ink);
  }
  // Top diamond surface (lush meadow on left, shimmering river & sea corner on right)
  for(let y=cy-hh;y<=cy+hh;y++){
    const span=round((1-Math.abs(y-cy)/hh)*hw);
    for(let x=64-span;x<=64+span;x++){
      const inRiver=(x-64+y-cy)>8&&(x-64+y-cy)<18&&y>cy-6;
      const inSea=(x-64)>4&&(y-cy)>-2&&(x-64+y-cy)>12;
      let c=inSea?'#25a8c9':inRiver?'#4cc9f0':((x+y)%5===0?'#6bc478':'#4ea867');
      if(inSea&&(x+round(t*6))%9===0&&y%3===0)c='#bdf4ff';
      dot(x,y,c);
    }
    dot(64-span,y,ink);dot(64+span,y,ink);
  }
  // Majestic snow-capped alpine peak rising on back-left of diamond!
  for(let j=0;j<24;j++){
    const r=round(j*.72);
    box(52-r,22+bob+j,r*2+1,1,ink);
    box(52-r+1,22+bob+j,r,1,j<9?'#ffffff':'#637894');
    box(52,22+bob+j,Math.max(0,r-1),1,j<9?'#d4ebff':'#455873');
  }
  // Animated sparkling waterfall pouring from mountain into turquoise river & cascading off right edge!
  for(let j=0;j<18;j++){
    const f=(j-round(t*14)+180)%6;
    box(57+round(j*.6),38+bob+j,3,1,f<2?'#ffffff':'#72efdd');
  }
  for(let j=0;j<16;j++){
    const f=(j-round(t*16)+180)%5;
    box(76,cy+15+j,4,1,f<2?'#ffffff':'#52d4e8');
  }
  // Tiny pixel pine trees on meadow
  for(const [tx,ty] of [[34,48],[41,54],[72,42],[82,45]]){
    for(let k=0;k<8;k++){const r=floor(k*.35);box(tx-r,ty+bob-k,r*2+1,1,k%2?'#1d5c48':'#2d8a65');}
  }
  starGlint(box,dot,102,22,2+round(sin(t*3)));
}

// 15. 化学｜晶体习题解答的技巧 — Jewel-like translucent isometric cubic unit cell with tangent face-centered colored spheres & glowing crystal facets
function crystal_problem_tips(g,t){
  const {box,dot,line,oval}=pen(g),ink='#101429',gold='#ffcb52';
  // Deep velvet-indigo starlight backdrop
  ['#0b0f26','#111738','#18214d','#212e63','#171e42'].forEach((c,i)=>box(0,i*20,128,20,c));
  for(let i=0;i<42;i++)dot(noise(i)*128,noise(i+60)*92,sin(t*2.4+i)>.3?'#cbf3f0':'#526c9e');
  // Subtle circular halo + crisp translucent isometric unit-cell box!
  oval(64,48,38,34,'#38bdf818');oval(64,48,26,24,'#a855f71c');
  const bob=round(sin(t*1.6)*2);
  // Isometric cube vertices around (64, 48+bob)
  const dx=28,dy=15,dz=28,cy=48+bob;
  const v={
    t:[64,cy-dz],tl:[64-dx,cy-dz+dy],tr:[64+dx,cy-dz+dy],tf:[64,cy-dz+2*dy],
    b:[64,cy+dz-2*dy],bl:[64-dx,cy+dz-dy],br:[64+dx,cy+dz-dy],bf:[64,cy+dz]
  };
  // Back edges (subtle dashed)
  for(const [a,b] of [[v.t,v.b],[v.b,v.bl],[v.b,v.br]])line(a[0],a[1],b[0],b[1],'#60a5fa55');
  // Draw shaded translucent glass crystal faces
  for(let i=0;i<dx;i++){
    const h=dz;
    box(64-dx+i,cy-dz+dy+round(i*dy/dx),1,h,'#38bdf822');
    box(64+i,cy-dz+2*dy-round(i*dy/dx),1,h,'#818cf822');
  }
  // Highlighted face-diagonal tangent line (the famous "找对相切" √2 a = 4r line!)
  line(v.tl[0],v.tl[1],v.bf[0],v.bf[1],'#ffd166aa');
  function atom(x,y,r,c1,c2,c3){
    oval(x,y,r+1,r+1,ink);oval(x,y,r,r,c1);oval(x-1,y-1,r-2,r-2,c2);box(x-round(r*.45),y-round(r*.45),2,2,c3);
  }
  // Back corner & face-center atoms
  atom(v.b[0],v.b[1],6,'#0e7490','#38bdf8','#e0f7ff');
  atom(v.t[0],v.t[1],7,'#0284c7','#7dd3fc','#ffffff');
  atom(v.tl[0],v.tl[1],7,'#0284c7','#7dd3fc','#ffffff');
  atom(v.tr[0],v.tr[1],7,'#0284c7','#7dd3fc','#ffffff');
  atom(v.bl[0],v.bl[1],7,'#0284c7','#7dd3fc','#ffffff');
  atom(v.br[0],v.br[1],7,'#0284c7','#7dd3fc','#ffffff');
  // Center & face-center glowing magenta-gold tangent atoms!
  const midL=[(v.tl[0]+v.bf[0])/2,(v.tl[1]+v.bf[1])/2];
  const midR=[(v.tr[0]+v.bf[0])/2,(v.tr[1]+v.bf[1])/2];
  const midT=[(v.t[0]+v.tf[0])/2,(v.t[1]+v.tf[1])/2];
  atom(64,cy,8,'#be185d','#f472b6','#ffe4f2');
  atom(midT[0],midT[1],6,'#d97706','#fde047','#fffef0');
  atom(midL[0],midL[1],7,'#be185d','#fb7185','#fff0f5');
  atom(midR[0],midR[1],7,'#7e22ce','#c084fc','#f5e6ff');
  // Crisp glowing front crystal wireframe edges
  for(const [a,b] of [[v.t,v.tl],[v.t,v.tr],[v.tl,v.tf],[v.tr,v.tf],[v.tl,v.bl],[v.tr,v.br],[v.tf,v.bf],[v.bl,v.bf],[v.br,v.bf]])
    line(a[0],a[1],b[0],b[1],'#bae6fd');
  atom(v.tf[0],v.tf[1],7,'#0284c7','#7dd3fc','#ffffff');
  atom(v.bf[0],v.bf[1],7,'#0284c7','#7dd3fc','#ffffff');
  starGlint(box,dot,22,22,2+round(sin(t*3)),'#7dd3fc');
  starGlint(box,dot,108,28,3+round(cos(t*3.2)),'#f472b6');
  starGlint(box,dot,102,74,2+round(sin(t*4)),gold);
}

// 16. 化学｜关于杂化的解题技巧1 — Vibrant retro-science chemistry poster: glowing O3/SO2 bent V-shape & tetrahedral molecular model with pulsing orbital clouds
function hybridization_tips_1(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#211738',gold='#ffcb52',cream='#fff8e8';
  // Warm plum-to-violet laboratory backdrop with subtle hex-ring wallpaper pattern
  ['#251942','#312154','#402b6b','#523882'].forEach((c,i)=>box(0,i*24,128,24,c));
  for(let y=12;y<96;y+=24)for(let x=12;x<128;x+=28){
    for(let a=0;a<6;a++){
      const r1=a*PI/3,r2=(a+1)*PI/3;
      line(x+round(cos(r1)*8),y+round(sin(r1)*8),x+round(cos(r2)*8),y+round(sin(r2)*8),'#ffffff12');
    }
  }
  // Glowing pedestal platform in bottom center
  oval(64,84,42,7,'#160e2b88');
  tile(26,76,76,8,ink);box(27,77,74,6,'#526487');box(29,77,70,2,'#a4b9db');
  // Floating shimmering orbital cloud petals behind the molecule!
  const pulse=1+sin(t*2.4)*.07;
  const lobes=[[0,-24,'#00b4d8','#90e0ef'],[-24,14,'#e63975','#ffafcc'],[24,14,'#10b981','#a7f3d0']];
  for(const [dx,dy,c1,c2] of lobes){
    for(let k=1;k<=5;k++){
      const lx=64+round(dx*k*.22*pulse),ly=44+round(dy*k*.22*pulse),r=2+round(k*1.6);
      oval(lx,ly,r+1,r+1,ink);oval(lx,ly,r,r,c1);oval(lx-1,ly-1,Math.max(1,r-2),Math.max(1,r-2),c2);
    }
  }
  // Glossy metallic bond rods & 3D shaded outer atoms (SO2/O3 isoelectronic theme!)
  const atoms=[[64,20,'#e63946','#ff9ebb'],[40,58,'#3b82f6','#bae6fd'],[88,58,'#10b981','#a7f3d0']];
  for(const [ax,ay] of atoms){
    line(64,44,ax,ay,ink);line(65,44,ax+1,ay,'#dce6f2');
  }
  // Lone-pair golden electron dots hovering on top orbital
  const lp=round(sin(t*4)*1.5);
  oval(60,12+lp,3,3,ink);oval(60,12+lp,2,2,gold);dot(59,11+lp,'#fff');
  oval(68,12-lp,3,3,ink);oval(68,12-lp,2,2,gold);dot(67,11-lp,'#fff');
  // Central golden-amber sulfur/carbon atom + outer shaded spheres
  oval(64,44,9,9,ink);oval(64,44,8,8,'#e08e16');oval(63,43,6,6,gold);box(60,40,3,3,'#fffef0');
  for(const [ax,ay,c1,c2] of atoms){
    oval(ax,ay,7,7,ink);oval(ax,ay,6,6,c1);oval(ax-1,ay-1,4,4,c2);box(ax-3,ay-3,2,2,'#fff');
  }
  starGlint(box,dot,16,22,2+round(sin(t*3)),'#90e0ef');
  starGlint(box,dot,112,24,2+round(cos(t*3.2)),gold);
}

// 17. 加法原理和乘法原理的应用 — Charming pastel wooden Galton pegboard + 4-color pyramid/pie-wheel coloring puzzle (2003 Gaokao theme!)
function addition_multiplication_principle(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#27213c',gold='#ffcb52',cream='#fff8e8';
  // Warm creamy butter-yellow tabletop workshop background
  ['#f7ead2','#f2dfc0','#ebd2ad'].forEach((c,i)=>box(0,i*32,128,32,c));
  // Left: Wooden Galton Pegboard where golden marbles drop & split across brass pegs into colorful bins!
  oval(40,88,30,4,'#b8916766');
  tile(12,10,56,78,ink);tile(14,12,52,74,'#8f533c');tile(16,14,48,70,'#323c5c');
  // Brass pegs in 4 triangular rows
  for(let r=0;r<4;r++)for(let c=0;c<=r;c++){
    const px=40+(c-r/2)*10,py=26+r*10;
    oval(px,py,2,2,ink);oval(px,py,1,1,gold);dot(px,py-1,'#fff');
  }
  // 4 colorful collection bins at bottom of pegboard
  const bins=['#ef476f','#ffd166','#06d6a0','#4cc9f0'];
  for(let i=0;i<4;i++){
    const bx=18+i*11;
    box(bx,68,10,14,ink);box(bx+1,69,8,12,'#1e2640');
    const fill=4+((i*3+floor(t))%7);
    box(bx+1,81-fill,8,fill,bins[i]);
  }
  // Animated glowing golden marble bouncing down the pegs!
  const p=(t*1.6)%4,row=floor(p),frac=p-row;
  const path=[0,-5,0,5,10];
  const mx=40+round(path[row]+(path[row+1]-path[row])*frac);
  const my=18+round((row+frac)*12-sin(frac*PI)*4);
  oval(mx,my,3,3,ink);oval(mx,my,2,2,gold);dot(mx-1,my-1,'#fff');
  // Right: Iconic 2003 Gaokao 5-sector color-ring puzzle lighting up in distinct valid colors!
  const cx=98,cy=48,sh=floor(t*1.4)%4;
  oval(cx,cy+26,20,4,'#b8916766');
  oval(cx,cy,23,23,ink);
  for(let y=-21;y<=21;y++)for(let x=-21;x<=21;x++){
    const d=x*x+y*y;
    if(d>21*21)continue;
    if(d<8*8){dot(cx+x,cy+y,d<5*5?'#fff3b0':gold);continue;}
    const quad=(x>=0?0:1)+(y>=0?0:2);
    const col=bins[(quad+sh)%4];
    dot(cx+x,cy+y,(Math.abs(x)<1||Math.abs(y)<1)?ink:col);
  }
  oval(cx,cy,9,9,ink);oval(cx,cy,7,7,gold);oval(cx-2,cy-2,2,2,'#fff');
  starGlint(box,dot,98,16,2+round(sin(t*3.5)),'#ef476f');
}

// 18. 化学｜从初中的行星模型到薛定谔方程 上上 — 4-stage atomic history museum showcase: Dalton sphere -> Thomson pudding -> Rutherford orbits -> Schrodinger cloud!
function planetary_to_schrodinger_1(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#15122b',gold='#ffcb52';
  // Rich deep cosmic museum gradient left -> right
  for(let x=0;x<128;x++){
    box(x,0,1,96,x<32?'#141b36':x<64?'#1a1d42':x<96?'#1d1747':'#170e3b');
  }
  for(let i=0;i<46;i++)dot(noise(i)*128,noise(i+44)*70,sin(t*2.4+i)>.3?'#fff6cc':'#5c74a8');
  // Sleek brass timeline rail & 4 illuminated pedestals along bottom
  box(4,78,120,4,ink);box(5,79,118,2,'#b87c32');box(6,79,116,1,gold);
  for(let i=0;i<4;i++){
    const px=16+i*32;
    tile(px-9,72,18,7,ink);box(px-8,73,16,5,'#3d4c73');box(px-6,73,12,2,'#7c92bd');
    oval(px,44,15,15,'#ffffff0a');
  }
  // Golden connecting progress beam flowing left to right
  const bx=16+round(((t*22)%96));
  line(16,44,112,44,'#ffd16633');
  oval(bx,44,3,3,'#fff4be88');dot(bx,44,'#fff');
  // Stage 1 (x=16): Dalton solid billiard sphere (terracotta-gold marble)
  oval(16,44,10,10,ink);oval(16,44,9,9,'#c44536');oval(14,42,6,6,'#f27d52');box(11,39,3,3,'#ffd8a8');
  // Stage 2 (x=48): Thomson plum-pudding sphere (rose-amber sphere with embedded glowing cyan electrons)
  oval(48,44,11,11,ink);oval(48,44,10,10,'#d97706');oval(47,43,8,8,'#fbbf24');
  for(const [ex,ey] of [[-4,-4],[4,-3],[0,2],[-4,5],[5,4]]){
    oval(48+ex,44+ey,2,2,ink);dot(48+ex,44+ey,'#38bdf8');
  }
  // Stage 3 (x=80): Rutherford/Bohr planetary orbits
  for(let a=0;a<32;a++){
    const th=a*PI/16;
    dot(80+round(cos(th)*13),44+round(sin(th)*6),'#72efddaa');
    dot(80+round(cos(th)*6),44+round(sin(th)*13),'#ffd166aa');
  }
  oval(80,44,4,4,ink);oval(80,44,3,3,'#ef476f');dot(79,43,'#fff');
  oval(80+round(cos(t*3)*13),44+round(sin(t*3)*6),2,2,'#72efdd');
  oval(80+round(cos(-t*2.4)*6),44+round(sin(-t*2.4)*13),2,2,gold);
  // Stage 4 (x=112): Schrodinger quantum probability electron cloud!
  oval(112,44,16,16,'#9d4edd33');oval(112,44,9,9,'#4cc9f044');
  for(let i=0;i<72;i++){
    const a=noise(i*4.1)*PI*2+t*.4,rad=(noise(i*8.3)+noise(i*15.1))*8.5;
    dot(112+round(cos(a)*rad),44+round(sin(a)*rad),rad<5?'#fff':rad<9?'#72efdd':'#e0aaff');
  }
  starGlint(box,dot,112,44,2+round(sin(t*3.5)),'#e0aaff','#fff');
}

// 19. 物理竞赛初体验 反射与折射 — Cross-section crystal water tank Snell's-law & apparent-depth (视深) diorama!
function physics_olympiad_optics(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#162138',gold='#ffcb52',cream='#fff8dc';
  // Clean deep navy laboratory backdrop
  ['#131d36','#1a2747','#223359'].forEach((c,i)=>box(0,i*16,128,16,c));
  // Cutaway glass water tank filling bottom half with shimmering animated water!
  box(0,48,128,48,'#0d4b6e');
  for(let y=48;y<96;y+=8)box(0,y,128,8,['#157a9e','#12688c','#0f5678','#0c4566','#0a3654','#082842'][(y-48)/8]);
  // Shimmering animated water surface meniscus with wave crest
  for(let x=0;x<128;x++){
    const wy=46+round(sin(x*.18+t*3)*1.2);
    box(x,wy,1,3,'#90f1ef');box(x,wy+2,1,2,'#4cc9f0');
  }
  // Caustic light ribbons dancing on the sandy tank floor
  box(0,86,128,10,'#9e7652');box(0,86,128,2,'#d9ad7c');
  for(let i=0;i<7;i++)box((i*21+round(t*6))%120,88+i%2*2,8,1,'#fff3b066');
  // Normal dashed vertical line at incidence point (x=54)
  for(let y=12;y<84;y+=4)box(54,y,1,2,'#ffffff66');
  // Glowing golden laser pointer in top-left shooting ray into water
  line(10,12,24,22,ink);line(11,11,25,21,'#64748b');line(12,11,24,20,'#cbd5e1');
  // Incident ray (24,21 -> 54,46)
  line(24,21,54,46,'#ffdf6b66');line(24,22,54,47,'#fff6cc');
  // Reflected ray bouncing symmetrically to top-right (54,46 -> 84,21)
  line(54,46,84,21,'#ffdf6b55');line(54,47,84,22,'#ffe599aa');
  // Refracted ray bending steeper downward through water (54,46 -> 74,84)
  line(54,47,74,84,'#72efdd88');line(55,47,75,84,'#ffffff');
  // Real gleaming gold coin resting on tank floor at (74,84) + dotted virtual "视深" coin floating higher at (74,64)!
  oval(74,85,8,4,ink);oval(74,85,7,3,'#d98a1e');oval(74,84,5,2,gold);dot(72,84,'#fff');
  for(let k=0;k<8;k++)dot(54+round(k*2.5),47+round(k*2.1),'#ff9ebb88');
  oval(74,64,7,3,'#ff9ebb44');oval(74,64,5,2,'#ffe599aa');
  // Little animated pixel bubble rising from coin & sparkle on surface
  const by=80-((round(t*14))%34);
  oval(88+round(sin(t*3)*2),by,2,2,'#cbf3f0');
  starGlint(box,dot,54,46,2+round(sin(t*4)),'#fff');
}

// 20. 杂谈｜关于初入高中的迷茫 — Golden-hour room corner with a vibrant cherry-red electric guitar leaning on a mini amp & floating music notes!
function high_school_confusion(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#271b38',gold='#ffcb52',cream='#fff5dd';
  // Warm golden-violet dusk bedroom wall bathed in diagonal sunset window light!
  ['#4e3a69','#664978','#855b85','#a8718c','#c98c8f'].forEach((c,i)=>box(0,i*14,128,14,c));
  // Diagonal warm amber window light beam slanting across wall & wood floor
  for(let y=0;y<72;y++)box(14+y*.55,y,42,1,'#ffd59e26');
  // Hardwood floor
  box(0,70,128,3,ink);box(0,73,128,23,'#804b4a');box(0,73,128,2,'#d99068');
  for(let y=79;y<96;y+=6)box(0,y,128,1,'#5c3238');
  // Classic tweed/black mini guitar amplifier on left
  oval(30,86,18,4,'#47242c88');
  tile(12,48,36,38,ink);box(13,49,34,36,'#2d2b42');box(15,51,30,7,'#c48e47');
  for(let i=0;i<4;i++)oval(19+i*7,54,2,2,ink);
  tile(15,60,30,22,ink);box(16,61,28,20,'#45415e');
  for(let y=63;y<80;y+=3)box(16,y,28,1,'#2d2b42');
  // Subtle pulsing speaker cone vibration
  const vib=sin(t*6)>.4?1:0;
  oval(30,71,7+vib,7+vib,'#666185');oval(30,71,4,4,'#2d2b42');
  // Coiled audio cable snaking from amp to guitar
  for(let x=46;x<68;x++)dot(x,84+round(sin(x*.35)*2),ink);
  // Hero Cherry-Red & Cream Electric Guitar leaning proudly against the wall!
  oval(76,87,22,5,'#47242c88');
  // Guitar neck & headstock slanting up-right
  for(let k=0;k<44;k++){
    const nx=72+round(k*.55),ny=54-k;
    box(nx-3,ny,6,2,ink);box(nx-2,ny,4,2,'#d49b63');box(nx-1,ny,2,2,'#5e3836');
    if(k%6===0)box(nx-2,ny,4,1,'#fff2cc');
  }
  // Headstock + tuning pegs
  tile(93,5,12,13,ink);box(94,6,10,11,'#c42438');box(95,7,4,9,'#f25c66');
  for(let i=0;i<3;i++)box(104,7+i*3,3,2,'#e2e8f0');
  // Curvy Strat-style cherry-red electric guitar body + cream pickguard + pickups
  oval(68,71,17,15,ink);oval(68,71,16,14,'#b81d32');oval(67,69,14,12,'#e63946');
  oval(63,65,9,7,'#ff7582');
  oval(74,56,9,10,ink);oval(74,56,8,9,'#e63946');oval(72,54,5,6,'#ff8590');
  // Cream pickguard & chrome pickups
  oval(71,69,10,9,ink);oval(71,69,9,8,cream);
  box(65,64,9,2,'#475569');box(66,69,9,2,'#475569');box(67,74,9,2,'#94a3b8');
  // Student canvas backpack resting on right
  oval(108,86,14,4,'#47242c88');
  tile(96,60,24,25,ink);box(97,61,22,23,'#3b5982');box(98,61,18,7,'#5c82b5');
  tile(100,72,16,10,ink);box(101,73,14,8,'#2a4163');box(103,75,10,2,gold);
  // Floating glowing musical eighth-notes drifting upward!
  for(let i=0;i<3;i++){
    const ny=44-((round(t*10)+i*16)%38),nx=42+i*12+round(sin(t*2.4+i)*4);
    const nc=['#ffe066','#72efdd','#ff9ebb'][i];
    oval(nx,ny,2,2,nc);box(nx+2,ny-7,1,7,nc);box(nx+2,ny-7,4,2,nc);
  }
}

// 21. 关于复赛，我想说 — Quiet rainy-night window view with raindrops sliding down glass, soft city bokeh outside & glowing silver-gold medal on sill
function about_semifinals(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#141b2e',gold='#ffcb52',cream='#fff5db';
  // Deep rainy midnight city sky outside glass + blurred warm bokeh streetlights
  ['#0b1529','#11213d','#182e52','#213d66','#294b78'].forEach((c,i)=>box(0,i*14,128,14,c));
  // Distant shadowed city skyline silhouettes
  for(let x=4;x<124;x+=12){
    const bh=16+round(noise(x)*24);
    box(x,70-bh,11,bh,'#0d182b');
    for(let wy=72-bh;wy<64;wy+=5)if(noise(x+wy)>.45)box(x+2+(wy%3)*2,wy,2,2,'#ffcf60aa');
  }
  // Soft circular warm city bokeh glows in the rain
  for(const [bx,by,r,c] of [[24,38,7,'#ff9f4328'],[96,34,9,'#4cc9f024'],[70,46,6,'#ff6b8b26'],[46,26,5,'#ffe06626']]){
    oval(bx,by,r,r,c);oval(bx,by,r-3,r-3,c);
  }
  // Animated diagonal raindrops & glistening drops sliding down the windowpane!
  for(let i=0;i<28;i++){
    const rx=(round(noise(i+5)*128)+round(t*3))%128,ry=(round(noise(i+62)*68)+round(t*(14+i%6)))%68;
    line(rx,ry,rx-1,ry+3,'#9be3ff66');dot(rx-1,ry+3,'#dff8ffaa');
  }
  // Dark window mullion & warm wooden sill foreground
  box(0,0,5,70,ink);box(123,0,5,70,ink);box(0,0,128,4,ink);
  box(0,68,128,4,ink);box(0,70,128,2,'#c78862');box(0,72,128,24,'#593742');
  for(let i=0;i<20;i++)box(noise(i)*128,74+noise(i+40)*20,10,1,'#7d4f5844');
  // Warm glowing bedside amber tea-light candle on left casting cozy light across sill
  oval(24,78,24,8,'#ffbe3322');
  tile(17,64,14,14,ink);box(18,65,12,12,'#e3f2fa88');box(19,69,10,7,cream);
  const fl=round(sin(t*8));
  oval(24+fl,62,2,4,'#ff942e');oval(24,63,1,2,'#fff7c4');
  // Neat stack of mock exam sheets & gleaming silver-gold Olympiad medal resting calmly on sill!
  tile(44,68,48,16,ink);box(45,69,46,14,'#d9ccb4');box(46,69,44,12,cream);
  box(50,72,22,2,'#64748b');box(50,76,16,1,'#94a3b8');
  // Crimson ribbon & luminous medal leaning on mock papers
  box(74,48,10,16,'#b81d2c');box(76,48,6,16,'#e63946');box(78,48,2,16,gold);
  oval(79,66,11,11,ink);oval(79,66,10,10,'#d48a1e');oval(79,66,8,8,gold);oval(79,66,5,5,'#fff2a8');
  const sw=round(sin(t*2.4)*5);
  box(78+sw,60,2,12,'#ffffffaa');
  // Steaming ceramic cocoa cup on right
  tile(101,62,16,16,ink);box(102,63,14,14,'#457b9d');box(108,64,7,12,'#8ecae6');
  oval(109,64,6,2,cream);oval(109,64,5,1,'#5e343d');
  for(let j=0;j<10;j++){const a=(j+t*4)%10;dot(109+round(sin(a*.7+t*2)*1.5),60-a,'#ffffffaa');}
  starGlint(box,dot,79,66,2+round(sin(t*3.5)));
}

// 22. 第39届物理竞赛预赛 ("捅了近代物理的窝") — Glowing glass photoelectric vacuum tube where golden photon wavelets knock cyan electrons across!
function physics_olympiad_39_prelim(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#14182b',gold='#ffcb52',cyan='#56cfe1';
  // Sleek dark modern-physics laboratory panel
  ['#12182b','#18223d','#1f2d4f','#18233d'].forEach((c,i)=>box(0,i*24,128,24,c));
  for(let x=0;x<128;x+=16)box(x,0,1,96,'#27396144');
  // Copper circuit wires & vintage analog microammeter along bottom!
  tile(44,70,40,20,ink);tile(45,71,38,18,'#e2e8f0');tile(47,73,34,14,'#fffef5');
  for(let a=-60;a<=60;a+=20){const r=a*PI/180;dot(64+round(sin(r)*12),84-round(cos(r)*10),'#475569');}
  const na=-.5+sin(t*3.6)*.45;
  line(64,85,64+round(sin(na)*11),85-round(cos(na)*10),'#e63946');oval(64,85,2,2,ink);
  line(20,54,20,80,'#e09132');line(20,80,44,80,'#e09132');
  line(108,54,108,80,'#e09132');line(84,80,108,80,'#e09132');
  // Large glowing rounded glass photoelectric vacuum tube in center!
  oval(64,42,46,24,ink);oval(64,42,44,22,'#19364f');oval(64,42,42,20,'#214969');
  // Glass specular highlight arc along top of vacuum bulb
  for(let x=34;x<=94;x++){const y=25+round((x-64)*(x-64)*.004);box(x,y,2,2,'#c7f4ff66');}
  // Curved polished metal cathode plate (left) + cylindrical anode collector (right)
  for(let j=-12;j<=12;j++){
    const cx=30+round(j*j*.035);
    box(cx-2,42+j,5,1,ink);box(cx-1,42+j,3,1,'#cbd5e1');dot(cx,42+j,'#fff');
  }
  tile(92,34,8,16,ink);box(93,35,6,14,'#e09132');box(94,35,2,14,gold);
  // Incoming golden ultraviolet photon wavelets striking cathode from top!
  for(let p=0;p<2;p++){
    const u=(t*1.2+p*.5)%1,px=54-round(u*22),py=10+round(u*30);
    for(let k=-4;k<=4;k++)dot(px+k,py-k+round(sin(k*1.4+t*10)*2),gold);
    oval(px,py,2,2,'#fff7c4');
  }
  // Knocked-out glowing cyan photoelectrons zipping across the vacuum tube to anode!
  for(let i=0;i<5;i++){
    const u=(t*1.4+i*.22)%1,ex=34+round(u*58),ey=34+i*4+round(sin(u*PI+i)*3);
    oval(ex,ey,4,4,'#4cc9f033');oval(ex,ey,2,2,cyan);dot(ex,ey,'#fff');
    box(ex-4,ey,3,1,'#4cc9f088');
  }
  starGlint(box,dot,32,40,2+round(sin(t*6)),gold);
  starGlint(box,dot,96,42,2+round(cos(t*6)),cyan);
}

// 23. 物理｜关于高中物理竞赛（一） — Cozy miniature museum display shelf with 3 iconic physics artifacts: falling apple, spinning golden gyroscope & horseshoe magnet with field lines!
function physics_olympiad_intro_1(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#261b33',gold='#ffcb52',cream='#fff7e0';
  // Warm sage-slate museum gallery wall with 3 soft overhead spotlight cones!
  ['#243342','#2c3f52','#364c61'].forEach((c,i)=>box(0,i*26,128,26,c));
  for(const sx of [22,64,106]){
    for(let y=0;y<72;y++){const hw=4+round(y*.24);box(sx-hw,y,hw*2,1,'#fff4c218');}
    tile(sx-6,0,12,5,ink);box(sx-5,1,10,3,'#64748b');box(sx-3,4,6,2,'#fff7c4');
  }
  // Thick varnished oak museum display shelf at y=72
  box(0,72,128,4,ink);box(0,73,128,2,'#ffd18a');box(0,76,128,20,'#8c4e3e');
  box(0,82,128,2,'#5e302c');
  // Artifact 1 (Left): Glossy red Newton's apple bouncing softly under gravity with dashed motion trail
  const ay=46+round(Math.abs(sin(t*2.6))*18);
  for(let y=22;y<ay-8;y+=4)dot(22,y,'#fff4be88');
  oval(22,72,8,2,'#3d1d2466');
  oval(22,ay,9,8,ink);oval(22,ay,8,7,'#c42034');oval(20,ay-1,5,5,'#f24c5c');
  box(17,ay-4,3,2,'#ffb8c0');box(22,ay-10,2,4,'#5c3324');oval(26,ay-9,4,2,'#52c46b');
  // Artifact 2 (Center): Gleaming golden spinning physics gyroscope balanced on needle stand!
  oval(64,72,12,3,'#3d1d2466');
  tile(56,66,16,6,ink);box(57,67,14,4,'#b87c32');box(59,67,10,1,gold);
  line(64,66,64,46,ink);line(64,66,64,46,gold);
  const tilt=sin(t*2)*.25;
  for(let a=0;a<48;a++){
    const th=a*PI/24;
    const gx=64+round(cos(th)*16),gy=42+round(sin(th)*16);
    dot(gx,gy,ink);dot(gx,gy-1,gold);
    const rx=64+round(cos(th)*15),ry=42+round(sin(th)*5+cos(th)*tilt*10);
    box(rx,ry,2,2,'#72efdd');
  }
  oval(64,42,3,3,ink);oval(64,42,2,2,'#fff');
  // Artifact 3 (Right): Classic red-and-blue horseshoe magnet with shimmering animated magnetic field arcs!
  oval(106,72,14,3,'#3d1d2466');
  for(let r=12;r<=20;r+=4)for(let a=0;a<20;a++){
    const th=a*PI/20+((t*1.2)%1)*.15;
    dot(106+round(cos(th)*r),44-round(sin(th)*r*.8),'#90f1ef88');
  }
  // U-shaped magnet
  tile(95,46,8,24,ink);box(96,47,6,22,'#d62839');box(96,47,6,6,'#e2e8f0');
  tile(109,46,8,24,ink);box(110,47,6,22,'#2563eb');box(110,47,6,6,'#e2e8f0');
  tile(95,62,22,10,ink);box(96,63,10,8,'#d62839');box(106,63,10,8,'#2563eb');
  starGlint(box,dot,64,20,2+round(sin(t*4)));
}

// 24. 杂谈｜浅谈写字的那些事 — Top-down macro writing desk: cream composition grid (作文格) with wood-and-gold fountain pen writing crisp strokes & glass inkwell!
function about_handwriting(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#231c2e',gold='#f5be4f',cream='#fffef5';
  // Warm walnut wood tabletop viewed straight from above!
  box(0,0,128,96,'#734436');
  for(let y=0;y<96;y+=6)box(0,y,128,1,'#5c3329');
  for(let i=0;i<36;i++)box(noise(i)*128,noise(i+50)*96,16,1,'#965d4644');
  // Crisp cream Chinese composition manuscript sheet (作文格) centered-left
  tile(12,10,78,78,'#42221d');tile(10,8,78,78,ink);tile(11,9,76,76,cream);
  // Crisp green traditional composition grid squares (5 cols x 4 rows)
  for(let r=0;r<4;r++){
    const y=16+r*16;
    box(16,y,66,1,'#52b788');box(16,y+12,66,1,'#52b788');
    for(let c=0;c<=5;c++)box(16+c*13,y,1,13,'#52b788');
  }
  // Crisp dark ink pixel characters appearing cell-by-cell smoothly!
  const count=12+floor((t*1.8)%8); // always at least 12 characters written, writing 12..19 live!
  let curX=22,curY=22;
  for(let i=0;i<Math.min(18,count);i++){
    const r=floor(i/5),c=i%5,gx=19+c*13,gy=18+r*16;
    // Distinct miniature pixel-calligraphy glyph patterns
    box(gx+1,gy+1,6,1,ink);box(gx+3,gy,1,8,ink);
    if(i%3===0){box(gx,gy+4,8,1,ink);box(gx+1,gy+7,6,1,ink);}
    else if(i%3===1){line(gx+3,gy+3,gx,gy+8,ink);line(gx+4,gy+3,gx+7,gy+8,ink);}
    else{tile(gx+1,gy+3,6,5,ink);box(gx+2,gy+4,4,3,cream);}
    curX=gx+4;curY=gy+6;
  }
  // Chunky angled mahogany-and-gold fountain pen gliding right at the active character!
  for(let k=0;k<36;k++){
    const px=curX+k,py=curY-round(k*.85);
    if(px>127||py<0)break;
    const c=k<5?gold:k<9?'#334155':k<29?'#8f2438':'#ffcb52';
    box(px-2,py-2,5,5,ink);box(px-1,py-1,3,3,c);
    if(k>10&&k<28)dot(px-1,py-1,'#e65c6e');
  }
  // Faceted glass ink bottle with midnight-blue ink in bottom-right corner
  oval(108,76,12,4,'#42221d88');
  tile(96,56,22,22,ink);box(97,57,20,20,'#9bd4f0');box(98,63,18,13,'#1e2952');
  box(99,59,3,15,'#ffffffaa');
  tile(101,49,12,8,ink);box(102,50,10,6,'#2d3247');box(103,50,4,5,'#64748b');
  starGlint(box,dot,curX-2,curY+2,2,gold);
}

// 25. 杂谈｜“双减”带给我们的思考 — Cinematic split-horizon diorama: towering neon city skyscrapers on left vs golden-hour hill with soaring red kite & paper plane on right!
function double_reduction_thoughts(g,t){
  const {box,dot,line,oval}=pen(g),ink='#1a1a36',gold='#ffcb52';
  // Left half (0..63): cool twilight metropolitan skyline; Right half (64..127): warm golden sunset sky!
  for(let y=0;y<96;y++){
    const b=floor(y/16);
    box(0,y,64,1,['#131938','#1b254f','#27366b','#374c85','#4d649e','#647cb0'][b]);
    box(64,y,64,1,['#5d84c9','#86a6db','#c2b5df','#f2b8b8','#ffd199','#ffe8b5'][b]);
  }
  // Left: dense illuminated city skyscrapers representing "内卷 / 大城市"
  const bldgs=[[2,28,14],[16,18,16],[32,34,12],[44,22,18]];
  for(const [bx,by,bw] of bldgs){
    box(bx,by,bw,96-by,'#141b33');box(bx,by,bw,2,'#3a4f80');
    for(let wy=by+5;wy<88;wy+=5)for(let wx=bx+2;wx<bx+bw-3;wx+=4){
      const lit=noise(wx*7+wy*13)>.35;
      if(lit)box(wx,wy,2,3,(wx+wy+floor(t))%7===0?'#72efdd':'#ffd573');
    }
  }
  // Glowing soft clouds & golden sun on right horizon
  oval(104,54,18,14,'#fff4be55');oval(104,54,11,9,'#fff9d6');
  for(let i=0;i<3;i++){
    const cx=66+((i*24+round(t*4))%58),cy=16+i*11;
    oval(cx,cy,12,4,'#fff4e3cc');
  }
  // Rolling sunlit green hillside on right
  for(let x=64;x<128;x++){
    const hy=round(66+sin((x-64)*.07)*6);
    box(x,hy,1,96-hy,'#3d8c65');box(x,hy,1,3,'#78c98a');
  }
  // Crisp white paper airplane soaring freely across the divide from city into sunset!
  const px=54+round(sin(t*1.6)*14),py=32+round(cos(t*1.6)*4);
  line(px-10,py+5,px+10,py-5,ink);line(px+10,py-5,px+3,py+9,ink);line(px-10,py+5,px+3,py+9,ink);
  for(let i=0;i<10;i++)line(px-9+i,py+5-round(i*.4),px+9,py-4,'#ffffff');
  line(px-3,py+5,px+9,py-4,'#93c5fd');
  // Soaring crimson diamond kite with fluttering bow tail over the hillside!
  const kx=104+round(sin(t*2.4)*4),ky=24+round(cos(t*2.4)*3);
  line(90,74,kx,ky,'#ffffff88');
  oval(kx,ky,7,9,ink);oval(kx,ky,6,8,'#e63946');box(kx-5,ky,11,1,gold);box(kx,ky-7,1,15,gold);
  for(let i=1;i<=3;i++)oval(kx-i*4,ky+8+i*4+round(sin(t*6+i)*2),2,1,i%2?gold:'#ff8fab');
  // Subtle golden vertical shimmer along split line
  box(63,0,2,96,'#ffffff22');
}

// 26. 语文｜剑走偏锋-文言文作文的利与弊 — Dramatic ink-wash mountains under crimson moon, gleaming celadon-bronze Jian sword (剑走偏锋!) crossing an ancient scroll & red seal!
function classical_chinese_essay(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#1f1621',red='#c92434',gold='#f2b857',paper='#f2ead9';
  ['#dfd3b8','#ebe1cc','#f2ead9','#ede3ce'].forEach((c,i)=>box(0,i*24,128,24,c));
  for(let i=0;i<50;i++)box(noise(i)*128,noise(i+60)*96,1+i%4,1,'#c7b79944');
  // Huge dramatic vermilion harvest moon behind misty ink-wash mountains
  oval(78,34,25,25,'#d94b4b26');oval(78,34,19,19,red);oval(76,32,15,15,'#e84a4a');
  for(let x=0;x<128;x++){
    const h1=round(50+sin(x*.05)*10+cos(x*.12)*5);
    box(x,h1,1,96-h1,'#a39e95');
    const h2=round(65+sin(x*.07+2)*7+cos(x*.15)*3);
    box(x,h2,1,96-h2,'#5e5a61');
    const h3=round(77+sin(x*.09+4)*4);
    box(x,h3,1,96-h3,'#2a222d');
  }
  // Unfurled vertical silk essay scroll on left-center with classic brushwork
  tile(20,16,32,64,ink);box(21,17,30,62,'#fff9eb');
  box(17,13,38,4,ink);box(18,14,36,2,'#9c563c');box(18,14,36,1,gold);
  box(17,79,38,4,ink);box(18,80,36,2,'#9c563c');box(18,80,36,1,gold);
  for(let c=0;c<3;c++){
    const cx=26+c*9;
    box(cx+4,21,1,52,'#e06d6d55');
    for(let r=0;r<7;r++)if((c+r)%4!==0)box(cx,23+r*7,3,4,ink);
  }
  // Gleaming diagonal ancient bronze-steel Jian sword ("剑走偏锋") — 2-pass (outline first, silver blade second!)
  const glintPos=(round(t*28))%54;
  for(let k=0;k<54;k++)box(40+k,70-k,6,6,ink);
  for(let j=-7;j<=7;j++)box(43+j,71+j,4,4,ink);
  for(let k=0;k<12;k++)box(38-k,72+k,5,5,ink);
  for(let k=0;k<54;k++){
    const sx=42+k,sy=72-k,sharp=Math.abs(k-glintPos)<4;
    box(sx-1,sy-1,4,4,sharp?'#ffffff':'#9cb8c9');
    box(sx-1,sy-1,2,2,sharp?'#fffef5':'#e3f4fc');
    dot(sx+2,sy+2,'#536b7d');
  }
  // Ornate golden sword crossguard, wrapped hilt, pommel & swaying crimson silk tassel!
  for(let j=-7;j<=7;j++){box(44+j,72+j,2,2,gold);dot(44+j,72+j,'#fff4b8');}
  for(let k=0;k<12;k++)box(39-k,73+k,3,3,k%3?'#8c1c2c':'#c92434');
  oval(27,86,4,4,ink);oval(27,86,3,3,gold);dot(26,85,'#fff');
  const tw=round(sin(t*3.2)*4);
  line(26,88,16+tw,94,red);line(27,88,18+tw,95,'#ff6b6b');line(25,88,14+tw,93,gold);
  // Blowing crimson maple leaves & imperial vermilion seal on right
  for(let i=0;i<10;i++){
    const lx=((i*19-round(t*14))%140+140)%140-6,ly=10+(i*13+round(sin(t*3+i)*4))%70;
    box(lx,ly,2,2,i%2?red:'#f0713e');
  }
  tile(105,12,14,22,ink);box(106,13,12,20,red);
  box(108,15,8,16,paper);box(110,17,4,3,red);box(109,22,6,2,red);box(110,26,4,3,red);
  starGlint(box,dot,94,18,2+round(sin(t*4)),'#fff');
}

// 27. 关于这个公众号的一些Q&A — Adorable retro sage-green handheld Q&A pager floating in soft sky clouds, LCD screen flipping Q? / A! (inspired by quicktype!)
function wechat_mp_qa(g,t){
  const {box,dot,oval,tile}=pen(g),ink='#1f2e30',mint='#3ed98a',gold='#ffcb52',cream='#fffef4';
  // Soft airy mint-to-cream sky with drifting fluffy clouds
  ['#6cc7b3','#8ad9c2','#aee8d3','#d4f4e4','#eefbf2','#fffdf5'].forEach((c,i)=>box(0,i*16,128,16,c));
  for(let i=0;i<4;i++){
    const cx=((i*38+round(t*5))%164)-18,cy=16+i%3*22;
    oval(cx,cy,16,7,'#ffffffcc');oval(cx+9,cy+2,11,5,'#e3f7ee');
  }
  // Floating chunky sage-green retro handheld Q&A console bobbing gently in center!
  const bob=round(sin(t*2)*2);
  oval(64,89,30,4,'#609e8d55');
  tile(28,10+bob,72,74,ink);tile(30,12+bob,68,70,'#228c5c');tile(30,11+bob,68,66,'#42c985');
  box(32,12+bob,64,2,'#9bf7c4');box(30,74+bob,68,4,'#1b704a');
  // Recessed dark bezel & backlit retro pixel LCD screen
  tile(35,16+bob,58,36,ink);tile(37,18+bob,54,32,'#263b42');
  tile(40,20+bob,48,26,ink);tile(41,21+bob,46,24,'#d2f7c8');
  for(let y=22;y<44;y+=2)box(41,y+bob,46,1,'#a8db9e44');
  // Power LED glowing coral/gold
  oval(38,24+bob,1,1,sin(t*4)>0?'#ff6b6b':gold);
  // Screen alternates cleanly between big bold "Q?" bubble and "A!" reply lines!
  const showA=(t%4)>=2;
  if(!showA){
    // Big crisp Q + ?
    tile(46,25+bob,14,15,'#1d4d3e');tile(48,27+bob,10,11,'#d2f7c8');
    box(54,35+bob,5,4,'#1d4d3e');box(57,38+bob,4,3,'#1d4d3e');
    // Big crisp ?
    box(68,25+bob,10,3,'#079c52');box(75,28+bob,3,4,'#079c52');
    box(71,32+bob,7,3,'#079c52');box(71,35+bob,3,2,'#079c52');box(71,39+bob,3,3,'#079c52');
  }else{
    // Big crisp A + animated answer bars
    box(48,25+bob,8,3,'#079c52');box(46,28+bob,3,13,'#079c52');box(55,28+bob,3,13,'#079c52');box(48,33+bob,8,3,'#079c52');
    const w=Math.min(20,round(((t%2)*18)));
    box(62,27+bob,20,3,'#1d4d3e');box(62,33+bob,w,3,'#079c52');box(62,39+bob,Math.min(14,w),2,'#34785a');
  }
  // Tactile dark-navy D-Pad on bottom-left + candy coral/gold A & B buttons on bottom-right!
  tile(44,56+bob,6,18,ink);tile(38,62+bob,18,6,ink);
  box(45,57+bob,4,16,'#334155');box(39,63+bob,16,4,'#334155');
  oval(47,65+bob,2,2,'#64748b');
  const pressA=showA&&((t%2)<.4);
  oval(82,60+bob+(pressA?1:0),6,6,ink);oval(82,60+bob+(pressA?1:0),5,5,'#ef476f');dot(80,58+bob,'#ffb3c6');
  oval(70,68+bob,6,6,ink);oval(70,68+bob,5,5,gold);dot(68,66+bob,'#fff9d6');
  // Speaker grille slits
  for(let i=0;i<3;i++)box(84+i*3,72+bob,2,4,'#1b704a');
  for(const [sx,sy] of [[16,24],[112,26],[14,68],[114,64]])starGlint(box,dot,sx,sy,2+round(sin(t*3.5+sx)));
}

// 28. /now/ — Cozy sunlit retro mechanical flip-clock ("12:25" live leaf flip) & spinning miniature vinyl turntable with drifting musical notes, wall shelf, and steaming celadon mug
function now_scene(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#231c36',gold='#ffcb52',coral='#ef5b6c',cream='#fff8e8',mint='#4cd99c';
  // Warm sunlit apricot-to-cream studio wall with subtle diagonal window light rays
  ['#f5cfb2','#f8dbc0','#fce7d0','#fff1dc','#fff7e8'].forEach((c,i)=>box(0,i*14,128,14,c));
  for(let y=0;y<70;y++){
    box(92-round(y*.65),y,18,1,'#ffffff46');
    box(116-round(y*.65),y,6,1,'#ffffff34');
  }
  // Cute framed mini pixel calendar pinned on upper-left wall
  tile(5,5,19,20,ink);box(6,6,17,18,'#fffdf7');box(6,6,17,5,coral);
  dot(10,8,cream);dot(18,8,cream);
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)box(8+c*3.5,13+r*3.5,2,2,(r===1&&c===2)?coral:'#c7b8a8');
  // Floating honey-oak wall shelf above flip-clock with tiny leaning books & trailing pothos plant!
  tile(34,20,42,4,ink);box(35,21,40,2,'#d98d5c');box(35,21,40,1,'#ffd29d');
  // Mini colorful books on left side of shelf
  tile(37,10,5,11,ink);box(38,11,3,9,'#4e74e6');box(38,13,3,1,gold);
  tile(42,12,5,9,ink);box(43,13,3,7,'#ef5b6c');box(43,15,3,1,cream);
  tile(47,11,5,10,ink);box(48,12,3,8,'#4cd99c');box(48,14,3,1,cream);
  // Tiny terracotta pot & swaying leafy vine on right side of shelf
  tile(61,13,9,8,ink);box(62,14,7,6,'#cc6647');box(65,14,4,6,'#f08e60');
  oval(65,12,5,3,'#2f7d57');oval(66,10,4,2,'#58b874');dot(64,10,'#9be897');
  const sw=round(sin(t*1.6));
  box(70,15,2,4,'#3c9466');box(71+sw,19,2,5,'#58b874');box(72+sw,24,2,3,'#9be897');
  // Floating golden dust motes dancing gently in the sunbeam
  for(let i=0;i<10;i++){
    const mx=16+round(noise(i*7)*98+sin(t*1.1+i)*3),my=8+round(noise(i*13+5)*54+cos(t*.9+i)*2);
    dot(mx,my,sin(t*2.5+i)>0?'#ffffff':'#ffe299aa');
  }
  // Varnished honey-oak tabletop in foreground
  box(0,68,128,3,ink);box(0,71,128,25,'#c97b53');box(0,71,128,3,'#f4b078');
  for(let y=76;y<96;y+=5)box(0,y,128,1,'#a85d40');
  for(let i=0;i<28;i++)box(noise(i)*128,74+noise(i+31)*20,10+noise(i+60)*14,1,'#e6986644');
  // Contact shadows under objects
  oval(52,82,31,5,'#7d3c2e77');
  oval(105,80,20,4,'#7d3c2e77');
  oval(12,84,9,3,'#7d3c2e77');
  // === HERO CENTER-LEFT: Chunky retro cream-and-coral mechanical split-flap Flip-Clock ===
  tile(26,76,8,6,ink);box(27,77,6,4,'#d99b38');
  tile(68,76,8,6,ink);box(69,77,6,4,'#d99b38');
  tile(79,54,5,12,ink);box(80,55,3,10,'#e8ae4a');box(80,56,2,8,'#fff0a8');
  // Rounded cream casing with coral top cap & soft bevel
  tile(21,31,60,47,ink);tile(23,33,56,43,'#d6bfa8');tile(23,32,56,40,cream);
  box(25,33,52,2,'#ffffff');
  tile(23,32,56,8,coral);box(25,33,52,2,'#ff94a1');box(23,40,56,2,ink);
  // Tiny pulsing emerald "LIVE / NOW" indicator LED on top-right of bezel
  const pulse=sin(t*3.2)>-.1;
  tile(68,34,7,4,ink);box(69,35,5,2,pulse?mint:'#276e54');if(pulse)dot(70,35,'#c9ffe8');
  for(let i=0;i<3;i++)box(28+i*4,35,2,2,'#fff0d9');
  // Recessed dark split-flap housing
  tile(26,44,50,28,ink);box(27,45,48,26,'#1a1b2b');
  // Two dark charcoal flip tiles (Left: "12", Right: "25" with crisp split-flap hinge)
  tile(29,47,21,22,'#2c2e45');box(30,48,19,20,'#353854');box(30,48,19,1,'#5c6087');
  tile(52,47,21,22,'#2c2e45');box(53,48,19,20,'#353854');box(53,48,19,1,'#5c6087');
  // Crisp pixel digits "12" on left tile (middle bar at y=56 & y=58 straddling 1px hinge at y=57!)
  box(34,51,2,14,cream);box(33,52,1,2,cream);box(33,63,4,2,cream);
  box(40,51,6,2,cream);box(44,53,2,4,cream);box(40,56,6,3,cream);box(40,59,2,4,cream);box(40,63,6,2,cream);
  // Crisp pixel digits "25" on right tile
  box(55,51,6,2,cream);box(59,53,2,4,cream);box(55,56,6,3,cream);box(55,59,2,4,cream);box(55,63,6,2,cream);
  box(63,51,6,2,cream);box(63,53,2,4,cream);box(63,56,6,3,cream);box(67,59,2,4,cream);box(63,63,6,2,cream);
  // Animated mechanical split-flap sweep every 3s
  const cyc=t%3,flipping=cyc>2.55,flipPhase=flipping?(cyc-2.55)/.45:0;
  if(flipping){
    const fy=round(48+flipPhase*18);
    box(53,fy,19,4,ink);box(54,fy+1,17,2,'#6d73a3');
  }
  // Thin 1px horizontal mechanical hinge seam + silver end pins
  box(29,57,44,1,ink);
  box(28,57,2,2,'#9aa5c7');box(49,57,2,2,'#9aa5c7');box(51,57,2,2,'#9aa5c7');box(72,57,2,2,'#9aa5c7');
  // Blinking golden colon dot between tiles
  if(sin(t*4)>0){dot(51,53,gold);dot(51,62,gold);}

  // === RIGHT COMPANION: Miniature walnut-and-mint Vinyl Turntable ===
  tile(87,52,37,29,ink);tile(89,54,33,25,'#6b3b36');tile(89,53,33,22,'#9e5a49');
  box(90,54,31,2,'#d98d6c');
  oval(102,64,12,9,ink);oval(102,64,11,8,'#242842');
  const ang=t*3.2,gx=102+round(cos(ang)*7),gy=64+round(sin(ang)*5);
  const gx2=102-round(cos(ang)*7),gy2=64-round(sin(ang)*5);
  box(gx-1,gy,3,1,'#7d8cc4');box(gx2-1,gy2,3,1,'#536094');
  oval(102,64,4,3,coral);dot(102,64,cream);
  oval(118,57,3,3,ink);oval(118,57,2,2,gold);
  line(118,57,111,65,ink);line(118,57,111,65,'#e2e8f0');
  box(109,64,3,3,coral);
  oval(93,76,2,2,ink);dot(93,76,mint);
  box(114,75,6,2,'#3c2124');box(115,75,2,2,gold);
  // Floating pastel pixel musical notes drifting up from the turntable!
  for(let i=0;i<3;i++){
    const phase=(t*.55+i*.33)%1;
    const nx=95+i*9+round(sin(t*2.4+i*2)*3),ny=46-round(phase*34);
    const nc=[coral,'#4e74e6',mint][i];
    if(ny>6){
      box(nx,ny,3,2,nc);box(nx+2,ny-5,1,6,nc);box(nx+2,ny-5,4,2,nc);
      if(i===1){box(nx+5,ny-4,1,5,nc);box(nx+4,ny+1,3,2,nc);}
    }
  }

  // === FOREGROUND LEFT ACCENT: Steaming celadon ceramic tea cup (with clear gap from clock!) ===
  tile(5,66,13,17,ink);box(6,67,11,15,'#5fb89c');box(11,67,6,15,'#8ce0c2');
  box(14,69,2,10,'#d4fff0');box(6,67,11,2,'#b8f5de');
  box(2,70,4,2,ink);box(2,76,4,2,ink);box(2,70,2,8,ink);box(3,71,2,6,'#5fb89c');
  for(let i=0;i<2;i++){
    for(let k=0;k<7;k++){
      const sy=63-k*3-((round(t*6)+i*5)%6),sx=9+i*4+round(sin(t*2+k*.9+i)*2);
      if(sy>38&&sy<64)box(sx,sy,2,1,'#ffffffaa');
    }
  }
  starGlint(box,dot,85,22,2+round(sin(t*3.6)),'#ffffff');
}

// 29. /friends/ — Magical constellation of 3 cozy floating pixel islands connected by swaying glowing lantern bridges & flying paper-airplane letters across a twilight sky!
function friends_scene(g,t){
  const {box,dot,line,oval,tile}=pen(g),ink='#1e1938',gold='#ffd166',coral='#ff6b81',mint='#5ce1b8',cream='#fff8e8';
  // Storybook twilight indigo-to-peach sky gradient
  ['#1d2454','#29346e','#3b4a8c','#5764a6','#857db8','#be99bf','#ebbfa9','#ffd9b3'].forEach((c,i)=>box(0,i*12,128,12,c));
  for(let i=0;i<26;i++){
    const sx=round(noise(i*11)*126)+1,sy=round(noise(i*17+3)*48)+2;
    const tw=sin(t*2.8+i*1.7);
    dot(sx,sy,tw>.45?'#fffbe0':tw>-.1?'#cbd8ffaa':'#8e9ed455');
  }
  // Luminous crescent moon on upper-left sky (band-matched sky cutout!)
  oval(16,16,9,9,'#fff2b82a');oval(16,16,6,6,'#fff5c0');
  for(let dy=-5;dy<=5;dy++){
    const hw=round(5*Math.sqrt(1-dy*dy/(5.38*5.38)));
    const py=14+dy;
    box(19-hw,py,hw*2+1,1,py<12?'#1d2454':'#29346e');
  }
  // Fluffy drifting lavender-peach clouds in lower distance
  for(let i=0;i<4;i++){
    const cx=((i*40+round(t*4.2))%166)-20,cy=78+(i%2)*8;
    oval(cx,cy,18,6,'#ffe8d6cc');oval(cx+11,cy-2,13,5,'#fff4eb');
    oval(cx-10,cy+1,11,4,'#f0c4c8aa');
  }

  function island(cx,cy,rx,depth){
    for(let dy=0;dy<depth;dy++){
      const w=Math.max(2,round(rx*(1-dy/depth*.88)+sin(dy*1.3+cx)*1.5));
      box(cx-w-1,cy+dy,w*2+2,1,ink);
      box(cx-w,cy+dy,w*2,1,dy%3===0?'#594f75':'#746794');
      box(cx-w,cy+dy,Math.max(1,round(w*.7)),1,'#463d61');
    }
    oval(cx,cy,rx+1,5,ink);oval(cx,cy,rx,4,'#388e6c');oval(cx,cy-1,rx-1,3,'#63c782');
    box(cx-rx+4,cy-3,rx*2-8,2,'#a4eb96');
    for(let vx=-rx+5;vx<=rx-5;vx+=6){
      const vl=3+round(noise(cx+vx)*5);
      box(cx+vx,cy+2,2,vl,'#2c6e58');dot(cx+vx,cy+2+vl,'#63c782');
    }
  }

  // Two-pass crisp pitched roof helper (dark outline pass first, vibrant shaded shingles pass second!)
  function roof(cx,baseY,halfW,h,cDark,cLight,cHi){
    for(let r=0;r<h;r++)box(cx-halfW+r-1,baseY-r-1,(halfW-r)*2+2,2,ink);
    box(cx-halfW-1,baseY,halfW*2+2,2,ink);
    for(let r=0;r<h;r++){
      const rw=(halfW-r)*2;
      box(cx-halfW+r,baseY-r,rw,1,r%2?cDark:cLight);
      if(rw>4)box(cx+1,baseY-r,Math.max(1,halfW-r-1),1,r%2?cLight:cHi);
    }
  }

  const bL=round(sin(t*1.6)*1.8),bC=round(sin(t*1.6+2.1)*1.8),bR=round(sin(t*1.6+4.2)*1.8);
  const lx=24,ly=62+bL, cx=64,cy=46+bC, rx=104,ry=60+bR;

  function lanternBridge(x1,y1,x2,y2,n,seed){
    for(let k=0;k<=26;k++){
      const u=k/26,px=x1+(x2-x1)*u,py=y1+(y2-y1)*u+sin(u*PI)*8;
      dot(px,py,'#2a2042');
    }
    for(let i=1;i<=n;i++){
      const u=i/(n+1),px=round(x1+(x2-x1)*u),py=round(y1+(y2-y1)*u+sin(u*PI)*8);
      const sw=round(sin(t*2.6+i+seed));
      const lc=[gold,coral,mint][(i+seed)%3];
      dot(px,py+1,'#544170');
      oval(px+sw,py+4,5,5,lc+'48');
      box(px+sw-1,py+2,3,4,ink);box(px+sw,py+3,1,2,lc);dot(px+sw,py+2,'#ffffff');
    }
  }
  lanternBridge(lx+10,ly-10,cx-14,cy-8,3,0);
  lanternBridge(cx+14,cy-8,rx-10,ry-10,3,2);

  // LEFT ISLAND: Cozy terracotta-roof cottage + smoking chimney + pine tree
  island(lx,ly,18,16);
  box(lx+6,ly-23,4,9,ink);box(lx+7,ly-22,2,7,'#b35449');
  for(let i=0;i<3;i++){
    const sp=(t*.7+i*.33)%1;
    oval(lx+8+round(sin(t*2+i)*2)+round(sp*4),ly-25-round(sp*12),2,2,'#ffffffaa');
  }
  tile(lx-9,ly-15,19,14,ink);box(lx-8,ly-14,17,12,cream);box(lx-8,ly-14,5,12,'#dfd0bd');
  roof(lx,ly-15,12,7,'#c43b48','#e85a64','#ff858d');
  tile(lx-5,ly-11,6,6,ink);box(lx-4,ly-10,4,4,gold);dot(lx-4,ly-10,'#fff');
  tile(lx+3,ly-9,5,8,ink);box(lx+4,ly-8,3,6,'#8c4f3e');
  box(lx-14,ly-9,2,7,'#5c3324');
  for(let r=0;r<4;r++)box(lx-17+r,ly-9-r*2,8-r*2,2,r%2?'#2c7a5b':'#45ad77');

  // CENTER HERO ISLAND: Shuijing's cobalt-roofed studio lighthouse & revolving light beam!
  island(cx,cy,21,18);
  const beamDir=sin(t*1.2);
  for(let k=1;k<24;k++){
    const bx=cx+round(beamDir*k*1.6),by=cy-25-round(k*.18);
    box(bx,by-round(k*.16),2,1+round(k*.32),'#fff7b82e');
  }
  tile(cx-12,cy-17,24,16,ink);box(cx-11,cy-16,22,14,cream);box(cx-11,cy-16,6,14,'#d9dbe8');
  roof(cx,cy-17,14,8,'#2c48b8','#486ce8','#7fa0ff');
  tile(cx-4,cy-29,8,6,ink);box(cx-3,cy-28,6,4,gold);box(cx-2,cy-27,4,2,'#ffffff');
  tile(cx-5,cy-32,10,4,ink);box(cx-4,cy-31,8,2,'#486ce8');dot(cx,cy-33,gold);
  tile(cx-8,cy-12,6,6,ink);box(cx-7,cy-11,4,4,gold);dot(cx-7,cy-11,'#fff');
  tile(cx+3,cy-12,6,6,ink);box(cx+4,cy-11,4,4,gold);dot(cx+4,cy-11,'#fff');
  tile(cx-2,cy-10,5,9,ink);box(cx-1,cy-9,3,7,'#3452ce');
  box(cx+15,cy-7,1,6,ink);tile(cx+13,cy-10,5,4,ink);box(cx+14,cy-9,3,2,coral);

  // RIGHT ISLAND: Sage-green greenhouse library cottage
  island(rx,ry,18,16);
  tile(rx-9,ry-15,19,14,ink);box(rx-8,ry-14,17,12,'#e3f6ec');box(rx-8,ry-14,5,12,'#b8decb');
  roof(rx,ry-15,12,7,'#1d7d5e','#36b888','#72e3b6');
  tile(rx-6,ry-12,12,8,ink);box(rx-5,ry-11,10,6,'#9bf6ff');box(rx-3,ry-11,6,5,gold);
  box(rx,ry-11,1,6,ink);box(rx-5,ry-8,10,1,ink);
  box(rx-7,ry-4,14,3,'#8c4f3e');
  dot(rx-5,ry-5,coral);dot(rx-1,ry-5,gold);dot(rx+3,ry-5,'#ff8fab');dot(rx+5,ry-5,coral);
  box(rx+12,ry-9,2,7,'#5c3324');
  oval(rx+13,ry-12,5,4,ink);oval(rx+13,ry-12,4,3,'#ff8fab');dot(rx+12,ry-13,'#ffd6e0');

  // ANIMATED PAPER AIRPLANE LETTER flying gracefully between neighbor islands!
  const trip=(t*.28)%1;
  const px=round(26+trip*76),py=round(22-sin(trip*PI)*12+sin(t*4)*2);
  for(let i=1;i<=4;i++){
    const tx=px-i*5,ty=py+round(sin((trip-i*.05)*PI)*4);
    if(tx>20&&tx<108)dot(tx,ty,i%2?'#fff6cc':'#9bf6ffaa');
  }
  line(px-5,py+2,px+5,py-1,ink);line(px+5,py-1,px-2,py+4,ink);
  line(px-4,py+1,px+4,py-1,'#ffffff');box(px-2,py+1,4,2,'#d9eeff');

  starGlint(box,dot,64,9,2+round(sin(t*3.8)),'#fff9d6');
  starGlint(box,dot,108,22,2+round(cos(t*3.2)),'#9bf6ff');
}

const scenes={reopening,fireworks,greeting,host,survey,christmas,zhixu,quicktype,pixel,shandong_jiafen,daily_physics_2,daily_math_chem,sine_diff_squares,solar_terms_poems,zhongkao_jiayou,reader_group,newyear_blessing_2023,ningbo_math_2023,newyear_art_1,reader_surveys,call_for_submissions,history_collection,geography_notes,crystal_problem_tips,hybridization_tips_1,addition_multiplication_principle,planetary_to_schrodinger_1,physics_olympiad_optics,high_school_confusion,about_semifinals,physics_olympiad_39_prelim,physics_olympiad_intro_1,about_handwriting,double_reduction_thoughts,classical_chinese_essay,wechat_mp_qa,now_scene,friends_scene};
const still=matchMedia('(prefers-reduced-motion: reduce)');
const cards=new Map();
for(const canvas of document.querySelectorAll('[data-scene]')){
  const draw=scenes[canvas.dataset.scene], g=canvas.getContext('2d',{alpha:false});
  if(!g || !draw)continue;
  const card={g,draw,visible:true,frame:-1,rate:canvas.width<64?8:12};
  draw(g,0);
  canvas.parentElement.classList.add('drawn');
  cards.set(canvas,card);
}
// Stop completely when the tab, or every illustrated card, is out of view.
let timer;
const origin=performance.now();
function update() {
  clearTimeout(timer);
  if(document.hidden)return;
  const elapsed=(performance.now()-origin)/1000;
  let soon=Infinity;
  for(const card of cards.values()) {
    if(!card.visible)continue;
    const step=still.matches?0:floor(elapsed*card.rate);
    if(step!==card.frame){
      card.draw(card.g,step/card.rate);
      card.frame=step;
    }
    soon=Math.min(soon,(step+1)/card.rate-elapsed);
  }
  if(!still.matches&&Number.isFinite(soon))timer=setTimeout(update,Math.ceil(1000*soon));
}
if('IntersectionObserver' in window) {
  const io=new IntersectionObserver(entries=>{
    for(const e of entries)cards.get(e.target).visible=e.isIntersecting;
    update();
  });
  for(const canvas of cards.keys())io.observe(canvas);
}
document.addEventListener('visibilitychange',update);
still.addEventListener('change',update);
update();
})();

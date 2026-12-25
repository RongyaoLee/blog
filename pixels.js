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

// ==================== HIGH-CRAFT PIXEL ART HELPERS (SHARED BY WEIWO SCENES) ====================
function wwTools(g){
  const p=pen(g),{box,dot,line,oval,tile}=p;
  const INK='#24223c',CREAM='#fff6dc',WHITE='#fffef5',GOLD='#ffcb52';
  function sky(cols,h=96){
    const n=cols.length,bh=Math.ceil(h/n);
    cols.forEach((c,i)=>box(0,i*bh,128,bh,c));
  }
  function clouds(t,y0=14,cnt=5,c1='#fff1d6',c2='#ffd0bc',spd=1.2){
    for(let i=0;i<cnt;i++){
      const x=((i*37+t*(spd+i%3*.35))%172)-24,y=y0+round(noise(i+31)*18);
      for(let j=0;j<4;j++){
        const r=4+round(noise(i*11+j)*4);
        oval(x+j*6,y-r*.4,r+2,r,c1);
        oval(x+j*6+1,y+1,r+1,max(1,r-2),c2);
      }
      box(x-6,y+1,28,3,c2);box(x-4,y-1,22,2,c1);
    }
  }
  function stars(t,n=50,h=54,c1='#fff6c8',c2='#8bb2d6'){
    for(let i=0;i<n;i++){
      const x=round(noise(i+3)*127),y=round(noise(i+81)*h);
      const on=sin(t*2.4+i*1.7)>.25;
      dot(x,y,on?c1:c2);
      if(i%11===0&&on){box(x-1,y,3,1,c1);box(x,y-1,1,3,c1);}
    }
  }
  function glint(x,y,r,c=GOLD,core=WHITE){
    box(x-r,y,r*2+1,1,c);box(x,y-r,1,r*2+1,c);
    if(r>=3)box(x-1,y-1,3,3,c);
    dot(x,y,core);
  }
  function hills(y0,layers){
    layers.forEach(([amp,freq,ph,col,hi],idx)=>{
      for(let x=0;x<128;x++){
        const y=round(y0+idx*7+sin(x*freq+ph)*amp+cos(x*freq*2.1+idx)*amp*.35+noise(x+idx*40)*1.3);
        box(x,y,1,96-y,col);
        if(hi)box(x,y,1,2,hi);
      }
    });
  }
  function desk(y0=64,lit=true){
    box(0,y0,128,2,'#3c243a');
    box(0,y0+2,128,3,lit?'#ffca82':'#9e6c64');
    box(0,y0+5,128,96-y0-5,lit?'#c97656':'#6d4751');
    if(lit){
      for(let y=y0+5;y<96;y++)box(84-(y-y0)*1.4,y,68,1,'#f29e65');
    }
    for(let i=0;i<42;i++){
      const gx=noise(i+12)*128,gy=y0+6+noise(i+95)*(90-y0);
      box(gx,gy,3+noise(i+44)*14,1,i%2?(lit?'#ffe19c44':'#9d727c30'):'#3b182d38');
    }
    box(0,y0+15,128,1,lit?'#974c4c':'#4c2f3c');
    box(0,y0+16,128,1,lit?'#f9b67344':'#8f657044');
  }
  function board(h=64){
    ['#133450','#173e56','#1b495d','#215663','#25616a','#28696b'].forEach((c,i)=>box(0,i*11,128,11,c));
    for(let i=0;i<70;i++)box(noise(i)*128,noise(i+29)*(h-4),1+i%6,1,'#cbfae214');
    box(0,0,128,3,'#4a2d3d');box(0,3,128,1,'#b56e57');
    box(0,h-3,128,3,'#4a2d3d');box(0,h-4,128,1,'#d99564');
    // Chalk tray props
    tile(10,h-5,11,3,INK);box(11,h-4,9,1,WHITE);
    tile(24,h-5,8,3,INK);box(25,h-4,6,1,'#ffd573');
    tile(104,h-6,14,4,INK);box(105,h-5,12,2,'#a86452');box(105,h-3,12,1,'#394b59');
  }
  function windowBg(t,mood='day'){
    if(mood==='day'){
      sky(['#5888b1','#70a8c8','#8bc4d0','#a5d5d2','#c6e4cd','#f6e2b9','#ffd599'],64);
      clouds(t,10,5,'#fff2d6','#ffcba8',1.2);
      hills(44,[[3.5,.09,1,'#84a7a4','#a7c6be'],[3,.13,3,'#5a8288','#79a29f']]);
    }else if(mood==='night'){
      sky(['#091431','#0e2044','#152f59','#1e416e','#2b5683'],64);
      stars(t,42,48);
      oval(94,16,8,8,'#fff4be');oval(97,14,7,7,'#0e2044');
      hills(46,[[4,.08,2,'#162c47','#26486b'],[3,.14,5,'#0e1f36',0]]);
    }else{
      sky(['#7e6cd1','#9a82e0','#be9ae3','#e8b3df','#ffccd4','#ffe0be'],64);
      clouds(t,14,4,'#fff0df','#ffc8cc',1);
      hills(46,[[3.5,.1,1,'#7d6699','#a68bbf'],[3,.14,4,'#534473',0]]);
    }
    // Framed oak window + sunbeam/moonbeam
    for(const x of [-2,118]){
      box(x,0,10,64,'#3e2841');box(x+1,0,8,62,'#8d4f50');box(x+4,0,3,62,'#d4855c');
    }
    box(0,0,128,4,'#3e2841');box(0,4,128,2,'#8d4f50');box(0,6,128,1,'#f2a96e');
    box(61,0,5,62,'#3e2841');box(62,0,3,62,'#8d4f50');box(64,0,1,62,'#e59b68');
    box(0,59,128,5,'#3e2841');box(0,60,128,2,'#ffd187');
    if(mood!=='night'){
      for(let y=6;y<60;y++){box(96-y*.6,y,14,1,'#fff9d824');box(114-y*.6,y,4,1,'#fff9d81c');}
    }
  }
  function bookStack(x,y,specs){
    let cy=y;
    for(const [w,h,c1,c2,hi] of specs){
      cy-=h;
      tile(x,cy,w,h,INK);
      box(x+1,cy+1,w-2,h-2,c1);
      box(x+1,cy+1,w-2,2,hi);
      box(x+w-5,cy+2,3,h-4,CREAM);
      box(x+4,cy+2,2,h-4,c2);box(x+8,cy+2,1,h-4,c2);
    }
  }
  function mug(x,y,c1,c2,t){
    oval(x+8,y+15,11,3,'#3e1b2d55');
    tile(x+13,y+4,7,8,INK);tile(x+14,y+5,5,6,c2);box(x+14,y+6,3,4,'#c97656');
    tile(x,y,15,15,INK);tile(x+1,y+1,13,13,c1);
    box(x+6,y+2,7,11,c2);box(x+11,y+3,2,8,WHITE);
    oval(x+7,y+2,6,2,CREAM);oval(x+7,y+2,5,1,'#5e343d');
    for(let i=0;i<2;i++)for(let j=0;j<10;j++){
      const a=(j+t*4+i*5)%10;
      box(x+4+i*5+round(sin(a*.7+t*2)*1.4),y-2-a,2,1,a<6?'#fffbe4d8':'#fffbe466');
    }
  }
  function lamp(x,y,shade,hi,t){
    oval(x,y+28,12,3,'#23152e66');
    tile(x-8,y+24,16,5,INK);box(x-7,y+25,14,3,'#b57e3c');box(x-5,y+25,8,1,'#ffe496');
    box(x-2,y+8,4,17,INK);box(x-1,y+8,2,17,'#d9a04e');box(x,y+8,1,16,'#fff0b5');
    // Light cone
    const pulse=sin(t*2.4)*.05;
    for(let j=0;j<32;j++){
      const hw=8+round(j*.75);
      box(x-hw,y+10+j,hw*2,1,pulse>0?'#ffea9422':'#ffea941c');
    }
    // Shade
    for(let j=0;j<11;j++){
      const hw=6+round(j*.65);
      box(x-hw-1,y+j,hw*2+2,1,INK);
      box(x-hw,y+j,hw*2,1,shade);
      box(x-hw+2,y+j,4,1,hi);
    }
    box(x-11,y+10,22,2,INK);box(x-9,y+10,18,1,'#fff5c0');
  }
  function lantern(x,y,r,t,sway=1.8,topY=0){
    const dx=round(sin(t*sway+x*.1)*2);
    const lx=x+dx;
    oval(lx,y,r+7,r+6,'#ff983226');oval(lx,y,r+3,r+3,'#ffbd4238');
    line(x,topY,lx,y-r-2,'#ffcf60');
    oval(lx,y,r+1,r+2,INK);
    oval(lx,y,r,r+1,'#c8233c');
    oval(lx,y,round(r*.72),r,'#f0434e');
    oval(lx-1,y-1,round(r*.38),round(r*.75),'#ff8f5c');
    box(lx-2,y-round(r*.4),2,round(r*.6),'#fff1a8');
    tile(lx-round(r*.55),y-r-3,round(r*1.1),4,INK);box(lx-round(r*.45),y-r-2,round(r*.9),2,GOLD);
    tile(lx-round(r*.55),y+r,round(r*1.1),4,INK);box(lx-round(r*.45),y+r+1,round(r*.9),2,GOLD);
    line(lx,y+r+4,lx-round(dx*.6),y+r+12,'#ff6054');
    line(lx+1,y+r+4,lx+1-round(dx*.6),y+r+10,GOLD);
  }
  function plant(x,y,t){
    oval(x,y+12,10,3,'#4a213055');
    tile(x-7,y,14,12,INK);box(x-6,y+1,12,10,'#b85242');box(x-1,y+1,6,10,'#ef8552');box(x+3,y+2,2,7,'#ffbe73');
    tile(x-8,y-2,16,4,INK);box(x-7,y-1,14,2,'#ef8552');box(x,y-1,7,1,CREAM);
    for(let i=-2;i<=2;i++){
      const sx=x+i*4+round(sin(t*1.6+i)*1.2),sy=y-9-Math.abs(2-Math.abs(i))*3;
      line(x,y-2,sx,sy,'#264a46');
      oval(sx,sy,4,3,i%2?'#3f8261':'#67ab5c');
      oval(sx-1,sy-1,2,1,'#b5dc6d');
    }
  }
  function flask(x,y,liq,hi,t){
    oval(x,y+22,15,3,'#2a1b3055');
    // Neck + conical body outline
    box(x-5,y-14,10,14,INK);box(x-4,y-13,8,13,'#cdeeff');box(x-2,y-13,3,12,WHITE);
    tile(x-7,y-16,14,4,INK);box(x-6,y-15,12,2,'#a4d8ec');box(x-4,y-15,5,1,WHITE);
    for(let j=0;j<22;j++){
      const hw=4+round(j*.52);
      box(x-hw-1,y+j,hw*2+2,1,INK);
      box(x-hw,y+j,hw*2,1,j<8?'#d8f3fc':liq);
      if(j>=8){
        box(x-hw+2,y+j,max(1,round(hw*.6)),1,hi);
        if(j===8)box(x-hw+1,y+j,hw*2-2,1,WHITE);
      }
      box(x-hw+2,y+j,2,1,'#ffffff88');
    }
    box(x-15,y+22,30,2,INK);
    for(let i=0;i<5;i++){
      const by=y+19-((round(t*14)+i*7)%26),bx=x+round(sin(t*2.6+i*2)*4);
      oval(bx,by,1,1,by<y+6?'#ffffffcc':WHITE);
    }
  }
  function chibi(x,y,hair,shirt,t,happy=false){
    const bob=round(sin(t*2.2+x)*.8);
    const cy=y+bob;
    // Shoulders
    tile(x-8,cy+6,16,11,INK);tile(x-7,cy+7,14,9,shirt);
    box(x-3,cy+7,6,3,WHITE);box(x-2,cy+9,4,2,'#e64b5d');
    // Head + hair
    oval(x,cy-2,9,8,INK);oval(x,cy-2,8,7,'#ffe5cc');oval(x-2,cy-5,5,3,'#fff4e4');
    oval(x,cy-6,9,5,INK);oval(x,cy-6,8,4,hair);
    box(x-8,cy-6,3,7,hair);box(x+5,cy-6,3,7,hair);
    box(x-4,cy-8,5,1,'#ffffff66');
    const blink=(t*1.2+x*.1)%4.5>4.3;
    for(const ex of [x-3,x+3]){
      if(blink)box(ex-1,cy-1,3,1,INK);
      else if(happy){box(ex-1,cy-2,3,1,INK);dot(ex-1,cy-1,INK);dot(ex+1,cy-1,INK);}
      else{box(ex-1,cy-2,2,3,INK);dot(ex-1,cy-2,WHITE);}
    }
    box(x-6,cy+1,2,1,'#ff9898');box(x+4,cy+1,2,1,'#ff9898');
    dot(x,cy+2,'#c95c68');
  }
  function pine(x,y,h,c1,c2,snow=0){
    box(x-1,y,3,5,'#3c2432');
    for(let k=0;k<h;k++){
      const r=floor(k*.26+k%4*.32);
      box(x-r-1,y-h+k,r*2+3,1,'#0b2230');
      box(x-r,y-h+k,r+1,1,c1);box(x,y-h+k,r+1,1,c2);
      if(snow&&k%4===3)box(x-r,y-h+k,max(1,r),1,'#dff6ff');
    }
  }
  const max=Math.max;
  return {p,INK,CREAM,WHITE,GOLD,sky,clouds,stars,glint,hills,desk,board,windowBg,bookStack,mug,lamp,lantern,plant,flask,chibi,pine};
}

// 01. 山东学子专属版｜转不转都加分 — Sunset lotus pond, leaping golden koi, lucky red envelope & floating lanterns
function shandong_jiafen(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#3c1c47','#66224c','#9c2c4f','#d4474e','#f47b54','#ffb469','#ffe29a'],54);
  W.clouds(t,8,4,'#ffd89e','#e86c63',1.1);
  // Warm setting sun + shimmering pond water
  oval(64,50,18,14,'#fff4be55');oval(64,50,12,10,'#fff3b0');
  ['#a8324c','#872546','#681f42','#4a193b','#341432'].forEach((c,i)=>box(0,54+i*9,128,9,c));
  for(let j=0;j<16;j++){
    const wy=56+j*2.4,ww=18-j*.7+round(sin(t*3+j)*3);
    box(64-ww,wy,ww*2,1,j%2?'#ffd573aa':'#ff996688');
  }
  // Distant curved red bridge & willow silhouette
  for(let x=0;x<48;x++){
    const y=53-round(sin(x/48*PI)*7);
    box(x,y,1,4,'#4f1933');box(x,y,1,1,'#f2845c');
  }
  // Lotus leaves & blooming pink lotus
  oval(24,78,16,5,ink);oval(24,78,14,4,'#226b5c');oval(22,77,9,2,'#4ea87f');
  oval(24,73,6,5,ink);oval(24,73,5,4,'#ff6b8b');oval(24,72,3,2,'#ffb3c6');dot(24,71,'#ffe484');
  // Detailed leaping golden-coral koi fish with scales & splash rings
  const arc=sin(t*2.4),kx=52+round(cos(t*2.4)*4),ky=44+round(arc*5);
  oval(54,66,18+round(Math.abs(arc)*6),3,'#fff0b566');oval(54,66,10+round(Math.abs(arc)*4),2,'#ffe484aa');
  // Tail fin
  for(let j=-7;j<=7;j++){
    const tx=kx+16+round(Math.abs(j)*.7);
    box(tx-1,ky+j,5,2,ink);box(tx,ky+j,3,1,j%2?'#ff5a43':'#ffc247');
  }
  oval(kx,ky,17,9,ink);oval(kx,ky,15,7,'#ef5b3a');
  oval(kx-2,ky-2,12,5,'#ff9a3c');oval(kx-4,ky-3,8,3,'#ffd452');oval(kx-6,ky-4,4,1,'#fff7c4');
  for(let i=-4;i<=8;i+=4)dot(kx+i,ky,'#c2362d');
  oval(kx-10,ky-2,2,2,ink);dot(kx-10,ky-2,'#fff');
  // Ornate lucky red envelope with gold clasp on right
  oval(102,77,15,4,'#240d2677');
  tile(88,43,27,33,ink);tile(89,44,25,31,'#c41e3a');box(90,45,23,12,'#e63946');
  line(90,56,101,62,'#ffd166');line(112,56,101,62,'#ffd166');
  oval(101,60,5,5,ink);oval(101,60,4,4,'#ffcb47');box(100,59,3,3,'#c41e3a');
  W.lantern(18,22,7,t,1.6);W.lantern(112,18,6,t,2.1);
  // Floating golden +10 badge & glints
  const py=22+round(sin(t*3)*2);
  tile(52,py-2,26,11,ink);tile(53,py-1,24,9,'#fff4c2');
  box(56,py+3,5,1,'#d62828');box(58,py+1,1,5,'#d62828');
  box(63,py+1,2,6,'#d62828');tile(67,py+1,6,6,'#d62828');box(69,py+2,2,4,'#fff4c2');
  W.glint(40,18,2+round(sin(t*4)));W.glint(84,28,2+round(cos(t*3.5)));
}

// 02. 每日好题｜两道物理自编题 — Chalkboard vector diagrams + swinging brass pendulum & inclined pulley block on oak desk
function daily_physics_2(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.board(64);
  // Crisp chalk trajectory parabola & force vectors on board
  line(10,48,54,48,'#80cbc4');line(14,14,14,52,'#80cbc4');
  for(let i=0;i<=32;i+=2)dot(16+i,46-round(sin(i/32*PI)*24),'#ffdf7e');
  line(80,22,112,22,'#80cbc488');line(96,12,96,36,'#80cbc488');
  line(96,24,114,16,'#ff8a80');dot(114,16,'#fff');
  W.desk(64,true);
  // Left: Brass pendulum frame casting moving shadow
  oval(32,77,17,4,'#7a3846');
  tile(18,72,28,5,ink);box(19,73,26,3,'#9e6147');box(20,73,24,1,'#f2b279');
  box(21,22,3,51,ink);box(22,23,1,49,'#e5b869');
  box(21,20,22,4,ink);box(22,21,20,2,'#ffd87a');
  const ang=sin(t*2.4)*.55,px=37+round(sin(ang)*32),py=24+round(cos(ang)*32);
  oval(px,75,5,2,'#6b2f3d66');
  line(37,24,px,py,'#fff3cc');
  oval(px,py,6,6,ink);oval(px,py,5,5,'#e59838');oval(px-1,py-1,3,3,'#ffd86b');dot(px-2,py-2,'#fff');
  // Right: Wooden inclined plane + brass pulley + sliding crimson block
  oval(90,78,28,5,'#7a3846');
  for(let i=0;i<44;i++){
    const h=round(i*.62);
    box(64+i,76-h,1,h+2,ink);
    box(65+i,75-h,1,Math.max(0,h),'#a65e4c');
    if(i>2)box(65+i,75-h,1,2,'#f2b47e');
  }
  box(63,76,47,3,ink);box(64,77,45,1,'#f5c188');
  // Pulley wheel at top
  oval(108,45,5,5,ink);oval(108,45,3,3,'#ffcb52');dot(108,45,ink);
  const u=(sin(t*1.8)+1)*.5,bx=97-round(u*24),by=50+round(u*15);
  line(bx+3,by-2,107,43,'#fff4cf');line(112,45,112,56+round(u*14),'#fff4cf');
  tile(109,56+round(u*14),7,7,ink);box(110,57+round(u*14),5,5,'#64748b');box(110,57+round(u*14),2,4,'#cbd5e1');
  tile(bx-6,by-6,12,10,ink);box(bx-5,by-5,10,8,'#d63a49');box(bx-5,by-5,10,2,'#ff8c82');
  line(bx-1,by-1,bx-12,by+6,'#ffdf6b');W.glint(bx-13,by+7,2);
}

// 03. 每日好题｜几道数化杂题 — Sunlit lab window + oak bench, test-tube rack, bubbling flask & open parabola notebook
function daily_math_chem(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.windowBg(t,'day');
  W.desk(60,true);
  // Open graph notebook on left with animated parabola & brass compass
  oval(34,79,28,5,'#823f49');
  tile(8,58,52,24,ink);tile(9,59,50,22,'#e8d5b5');tile(10,59,48,20,W.WHITE);
  box(33,59,2,21,'#c7b08c');
  for(let x=14;x<32;x+=4)box(x,61,1,16,'#d8e6f5');
  for(let y=63;y<78;y+=4)box(12,y,20,1,'#d8e6f5');
  line(12,75,31,75,'#5c6f91');line(22,61,22,77,'#5c6f91');
  for(let i=-8;i<=8;i++)dot(22+i,74-round(i*i*.18),'#3457d5');
  const mx=round(sin(t*2.4)*7);
  oval(22+mx,74-round(mx*mx*.18),2,2,'#ef476f');
  for(let i=0;i<4;i++)box(38,63+i*4,14-i%2*4,2,'#889cb8');
  // Test-tube rack in mid-background
  tile(65,36,24,26,ink);box(66,37,22,24,'#9e5b48');box(67,40,20,19,'#5888b144');
  box(66,43,22,3,'#e09b63');box(66,57,22,4,'#c97b53');
  [['#ff6b8b','#ffb3c6'],['#ffcb52','#fff0a8'],['#4ecdc4','#b2f7ef']].forEach(([c,hi],i)=>{
    const tx=70+i*6;
    tile(tx,30,5,27,ink);box(tx+1,31,3,25,'#dff6ff');
    const lv=42+round(sin(t*2+i)*2);
    box(tx+1,lv,3,56-lv,c);box(tx+1,lv,1,56-lv,hi);
  });
  // Large glowing bubbling Erlenmeyer flask on right
  W.flask(104,54,'#1cb5a8','#6ef0dc',t);
  W.glint(95,36,2+round(sin(t*3)));W.glint(116,44,2);
}

// 04. 数学｜正弦平方差公式 — Starry indigo observatory, retro CRT oscilloscope with glowing sine waves & brass armillary
function sine_diff_squares(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#0a1026','#111a3b','#192552','#23326b','#304282'],62);
  W.stars(t,48,52);
  W.desk(62,false);
  // Retro CRT Oscilloscope in center-left
  oval(48,77,38,6,'#24122b88');
  tile(12,18,72,56,ink);tile(14,20,68,52,'#6e7d9e');tile(15,20,66,49,'#b8c7de');
  box(16,20,64,2,'#eef5ff');box(79,22,2,46,'#8d9db8');
  tile(18,24,52,42,ink);tile(20,26,48,38,'#0d2638');tile(21,27,46,36,'#123447');
  for(let y=28;y<62;y+=2)box(21,y,46,1,'#091b2844');
  for(let x=26;x<66;x+=8)box(x,27,1,36,'#29697a44');
  line(21,45,67,45,'#4593a6');
  // Intersecting luminous sine waves + golden sine-squared difference wave
  for(let x=22;x<66;x++){
    const a=(x-22)*.14+t*2.2;
    dot(x,45-round(sin(a)*13),'#4cc9f0');
    dot(x,45-round(sin(a*.5)*10),'#ff6b9d');
    const sq=sin(a)*sin(a)-sin(a*.5)*sin(a*.5);
    box(x,45-round(sq*12),1,2,'#ffdf6b');
  }
  // Control dials on right bezel
  for(let i=0;i<3;i++){
    oval(75,30+i*12,4,4,ink);oval(75,30+i*12,3,3,'#4a5978');dot(74,29+i*12,'#fff');
  }
  box(73,61,5,2,sin(t*4)>0?'#52f2c8':'#206958');
  // Spinning brass unit-circle armillary on right
  oval(105,77,15,4,'#24122b88');
  tile(96,72,18,5,ink);box(97,73,16,3,'#c98f3a');box(99,73,10,1,'#ffe496');
  box(104,58,3,15,ink);box(105,59,1,13,'#ffd166');
  for(let a=0;a<48;a++){
    const r=a*PI*2/48;
    dot(105+round(cos(r)*15),44+round(sin(r)*15),'#ffcb52');
    dot(105+round(cos(r)*14),44+round(sin(r)*7),'#e09a3c');
  }
  const th=t*1.8,ux=105+round(cos(th)*15),uy=44-round(sin(th)*15);
  line(105,44,ux,uy,'#72efdd');oval(ux,uy,3,3,ink);oval(ux,uy,2,2,'#ff6b9d');dot(ux-1,uy-1,'#fff');
  W.glint(105,44,2);
}

// 05. 唯我诗社｜二十四节气杂诗 — Painterly 4-seasons classical Chinese river valley panorama
function solar_terms_poems(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  // Smooth seasonal sky gradient left->right (spring dawn -> summer sky -> autumn dusk -> winter moon)
  for(let x=0;x<128;x++){
    const s=x/128;
    const cTop=s<.25?'#f7bfd1':s<.5?'#72c5e8':s<.75?'#f29466':'#1c315e';
    const cMid=s<.25?'#ffe2ea':s<.5?'#b6ebee':s<.75?'#ffd08a':'#3b598a';
    const cLow=s<.25?'#fff5e4':s<.5?'#e4f9ec':s<.75?'#ffeab5':'#7b9bc4';
    box(x,0,1,20,cTop);box(x,20,1,20,cMid);box(x,40,1,18,cLow);
  }
  // Winter crescent moon + stars on right
  oval(112,14,6,6,'#fff4be');oval(115,12,5,5,'#1c315e');
  for(let i=0;i<10;i++)dot(94+round(noise(i)*32),4+round(noise(i+30)*28),'#fff8d6');
  // Distant misty mountain range changing season tint
  for(let x=0;x<128;x++){
    const h=round(46+sin(x*.06)*7+cos(x*.13)*4);
    const col=x<32?'#a3b8c9':x<64?'#5da399':x<96?'#b86d57':'#4e6b8f';
    box(x,h,1,66-h,col);box(x,h,1,2,x>=96?'#eef7ff':'#ffffff44');
  }
  // Winding river across bottom
  for(let x=0;x<128;x++){
    const col=x<32?'#7ec4cf':x<64?'#39a3a8':x<96?'#d9875b':'#507aa6';
    box(x,64,1,32,col);
  }
  for(let i=0;i<24;i++)box((i*13+round(t*4))%128,68+i%6*4,5,1,'#ffffff66');
  // Spring: lush pink cherry tree on left bank
  oval(16,66,20,7,'#68b684');
  box(11,42,4,24,ink);box(12,42,2,23,'#784846');
  for(const [dx,dy,r] of [[-5,-4,8],[4,-7,9],[11,-1,7],[-1,3,7]]){
    oval(12+dx,40+dy,r+1,r,ink);oval(12+dx,40+dy,r,r-1,'#ff8fab');oval(11+dx,39+dy,r-3,r-3,'#ffd1dc');
  }
  for(let i=0;i<7;i++)dot((i*9+round(t*7))%36,(14+i*11+round(t*9))%76,'#ff9ebb');
  // Summer: stone arch bridge & emerald lotus pond
  oval(48,80,14,4,'#206954');oval(48,79,11,3,'#41a67e');
  oval(48,75,5,4,ink);oval(48,75,4,3,'#ff6b8b');dot(48,74,'#ffe58f');
  for(let x=34;x<=62;x++){
    const a=round(sin((x-34)/28*PI)*7);
    box(x,60-a,1,4,'#d9d2c5');box(x,59-a,1,1,'#fffef5');
  }
  // Autumn: crimson maple & traditional Chinese pavilion
  oval(80,67,18,6,'#c7753e');
  box(66,52,3,14,ink);box(67,52,1,13,'#6e3b2b');
  oval(67,48,7,6,ink);oval(67,48,6,5,'#e85d04');oval(66,47,3,3,'#ffba08');
  box(78,47,12,16,ink);box(79,48,10,14,'#a82838');box(81,50,6,9,'#ffd97d');
  for(let i=0;i<10;i++)box(84-i-2,39+i,i*2+4,1,i%2?'#422c46':'#b83b3b');
  box(73,48,22,2,'#ffd166');
  for(let i=0;i<6;i++)box(65+(i*7+round(t*5))%30,(22+i*12+round(t*8))%74,2,1,'#e63946');
  // Winter: snowy bank, gnarled plum tree & falling snow
  oval(112,68,20,7,'#e8f4fc');
  line(114,66,104,44,'#3a2c3d');line(115,66,120,40,'#3a2c3d');
  for(const [px,py] of [[104,44],[109,49],[119,41],[122,48],[113,38]]){
    oval(px,py,3,3,ink);oval(px,py,2,2,'#e63946');dot(px,py,'#fff');
  }
  for(let i=0;i<14;i++)dot(94+(i*7+round(sin(t+i)*2))%34,(i*13+round(t*11))%94,'#ffffff');
}

// 06. 中考加油！ — Golden sunrise over campus rooftops, rising Kongming lanterns & sparkling star trophy
function zhongkao_jiayou(g,t){
  const W=wwTools(g),{box,dot,oval,tile}=W.p,ink=W.INK;
  W.sky(['#27234a','#4b3668','#874c6b','#c9665e','#f0965b','#ffc86b','#ffefad'],64);
  W.clouds(t,12,4,'#ffe5a8','#e8806a',.9);
  // Radiant golden sunrise behind hills
  oval(64,62,32,24,'#fff2b244');oval(64,62,22,17,'#ffe484aa');oval(64,62,14,11,'#fff9d6');
  W.hills(52,[[5,.07,1,'#6b4568',0],[4,.11,3,'#412e52','#7a526e']]);
  // Distant school campus silhouette with warm lit windows
  box(6,50,24,18,'#2c2142');box(98,48,26,20,'#2c2142');
  for(let i=0;i<3;i++){box(10+i*7,54,4,4,'#ffd670');box(102+i*7,53,4,4,'#ffd670');}
  // Floating glowing Kongming lanterns rising
  for(let i=0;i<7;i++){
    const lx=12+i*18+round(sin(t*1.4+i)*3),ly=64-((round(t*7)+i*13)%62);
    oval(lx+3,ly+4,7,7,'#ffae332a');
    tile(lx,ly,7,9,ink);box(lx+1,ly+1,5,7,'#ef4747');box(lx+2,ly+2,3,4,'#ffdc73');dot(lx+3,ly+8,'#fff');
  }
  // Rooftop stone parapet foreground
  box(0,68,128,4,ink);box(0,69,128,2,'#ffd18a');box(0,72,128,24,'#5c4a6b');
  for(let x=0;x<128;x+=16)box(x,72,1,24,'#3e314d');
  // Ornate gleaming golden star trophy sitting on parapet
  oval(64,84,18,4,'#24193388');
  tile(50,76,28,8,ink);box(51,77,26,6,'#8d4b3e');box(53,77,22,2,'#e38f60');
  box(59,66,10,11,ink);box(60,67,8,9,'#e09226');box(62,67,3,8,'#ffe58f');
  // Trophy handles & cup
  tile(45,48,8,12,ink);tile(47,50,5,8,'#ffcb52');
  tile(75,48,8,12,ink);tile(76,50,5,8,'#ffcb52');
  tile(51,42,26,25,ink);tile(52,43,24,23,'#e89a25');tile(54,44,18,20,'#ffcf4d');
  box(56,45,4,16,'#fff4be');
  W.glint(64,53,4+round(sin(t*3)),'#fffef5','#ffcb52');
  W.glint(38,34,2+round(cos(t*4)));W.glint(92,38,2+round(sin(t*3.5)));
}

// 07. 官方读者交流群 — Cozy sunlit cafe table with 3 expressive chibi students, steaming mugs & animated chat bubbles
function reader_group(g,t){
  const W=wwTools(g),{box,dot,oval,tile}=W.p,ink=W.INK;
  W.windowBg(t,'day');
  // 3 cute chibi students chatting warmly behind table
  W.chibi(28,54,'#3c2b4a','#4d79e6',t,sin(t*2)>.3);
  W.chibi(64,52,'#8f4539','#e85d75',t+1.5,sin(t*2+1)>.2);
  W.chibi(100,54,'#2b3d52','#28a385',t+3,sin(t*2+2)>.3);
  W.desk(66,true);
  W.mug(16,66,'#ef6461','#ff9f8e',t);
  W.mug(96,65,'#45a29e','#7de3d8',t+2);
  // Open notebook in center of table
  oval(64,82,20,4,'#823f49');
  tile(48,70,32,14,ink);tile(49,71,30,12,W.WHITE);box(63,71,2,12,'#cbd5e1');
  for(let i=0;i<3;i++){box(52,74+i*3,9,1,'#7d91b5');box(67,74+i*3,9,1,'#7d91b5');}
  // Floating outlined chat bubbles with animated typing & pixel heart
  const b1=12+round(sin(t*2.4)*2),b2=16+round(cos(t*2.4)*2);
  tile(12,b1,38,20,ink);tile(13,b1+1,36,18,W.WHITE);
  box(26,b1+19,4,3,ink);box(27,b1+18,2,3,W.WHITE);
  box(18,b1+6,22,2,'#4268ea');box(18,b1+11,14,2,'#8da8f7');
  for(let i=0;i<3;i++)dot(35+i*3,b1+12,floor(t*4)%3===i?'#4268ea':'#cbd5e1');
  tile(72,b2,42,21,ink);tile(73,b2+1,40,19,'#e2f7f0');
  box(92,b2+20,4,3,ink);box(93,b2+19,2,3,'#e2f7f0');
  // Tiny red pixel heart inside bubble
  box(79,b2+7,2,2,'#ef476f');box(83,b2+7,2,2,'#ef476f');box(78,b2+9,8,2,'#ef476f');box(80,b2+11,4,2,'#ef476f');dot(81,b2+13,'#ef476f');
  box(90,b2+7,18,2,'#087b61');box(90,b2+12,13,2,'#52b788');
  W.glint(60,20,2+round(sin(t*3.5)));
}

// 08. 唯我学社祝您在新年里金榜题名 — Snowy Chinese New Year street, glowing tiled eaves, twin swaying lanterns & fireworks
function newyear_blessing_2023(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#0c122e','#161e45','#242c5c','#393a70','#574578'],64);
  W.stars(t,40,46);
  // Blooming golden & coral fireworks in the night sky
  for(const [fx,fy,c1,c2,off] of [[44,24,'#ffcb52','#ff6b6b',0],[86,20,'#72efdd','#ffd166',1.8]]){
    const ph=(t*.7+off)%2.4;
    if(ph<1.4){
      const r=ph*14;
      for(let a=0;a<12;a++){
        const th=a*PI/6,x=fx+round(cos(th)*r),y=fy+round(sin(th)*r+ph*ph*2);
        dot(x,y,a%2?c1:c2);
        if(ph>.3&&ph<1.1)dot(fx+round(cos(th)*r*.6),fy+round(sin(th)*r*.6),W.WHITE);
      }
    }
  }
  // Traditional snow-capped Chinese tiled pavilion rooftops
  box(0,66,128,30,'#3b1c2e');
  for(let i=0;i<16;i++){
    box(8-i*.5,50+i,112+i,1,i<3?'#e3f4ff':i%2?'#4a253a':'#692c40');
  }
  box(4,65,120,3,ink);box(4,66,120,1,'#ffd166');
  // Warm glowing wooden lattice windows
  for(const wx of [18,86]){
    tile(wx,72,24,20,ink);box(wx+1,73,22,18,'#ffbd42');box(wx+3,75,18,14,'#fff3b0');
    box(wx+11,73,2,18,'#8c2f39');box(wx+1,81,22,2,'#8c2f39');
  }
  // Ornate red-and-gold blessing scroll in center
  tile(51,69,26,25,ink);tile(52,70,24,23,'#c1121f');
  box(50,68,28,3,ink);box(51,69,26,1,'#ffd166');
  box(50,92,28,3,ink);box(51,93,26,1,'#ffd166');
  for(let i=0;i<3;i++)tile(60,73+i*6,8,4,'#ffd166');
  W.lantern(24,38,9,t,1.5);W.lantern(104,38,9,t+1,1.5);
  // Gentle snow
  for(let i=0;i<26;i++)dot((noise(i)*128+sin(t+i)*3)%128,(noise(i+55)*96+t*8)%96,'#ffffffbb');
}

// 09. 数学｜2023年1月宁波九校高一期末较难题解析 — Midnight study desk, brass lamp, glowing holographic 3D polyhedron & compass
function ningbo_math_2023(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.windowBg(t,'night');
  W.desk(62,false);
  W.lamp(106,36,'#206a5d','#4ecdc4',t);
  // Open geometry workbook on oak desk
  oval(54,81,34,6,'#1e102688');
  tile(20,62,68,24,ink);tile(21,63,66,22,'#d4c0a1');tile(22,63,64,20,W.WHITE);
  box(53,63,2,21,'#b59e7d');
  for(let i=0;i<4;i++){box(26,67+i*4,22-i%2*5,1,'#64748b');box(59,67+i*4,22-i%2*4,1,'#64748b');}
  // Luminous hovering 3D wireframe cube + octahedron projection above book!
  oval(54,42,24,20,'#38bdf81e');oval(54,42,15,13,'#72efdd26');
  const a=t*.9,b=t*.6,pts=[];
  for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1]){
    const x1=sx*cos(a)-sz*sin(a),z1=sx*sin(a)+sz*cos(a);
    const y2=sy*cos(b)-z1*sin(b);
    pts.push([54+round(x1*15),40+round(y2*15)]);
  }
  for(const [u,v] of [[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]])
    line(pts[u][0],pts[u][1],pts[v][0],pts[v][1],'#56cfe1');
  line(pts[0][0],pts[0][1],pts[7][0],pts[7][1],'#ffd16688');
  for(const [x,y] of pts){box(x-1,y-1,3,3,'#ffd166');dot(x,y,'#fff');}
  // Wooden set square & brass compass on left
  for(let i=0;i<16;i++)box(6,68+i,16-i,1,i===0||i===15?ink:'#e9c46a');
  box(8,73,6,6,'#6d4751');
  W.glint(34,26,2+round(sin(t*3)),'#72efdd');W.glint(74,28,2+round(cos(t*3)));
}

// 10. 唯我学社新年贺图#1 — Adorable shaded white jade rabbit in red scarf holding glowing lantern by snowy plum tree
function newyear_art_1(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#0d1838','#162852','#213c6e','#305388','#4c72a3'],68);
  W.stars(t,46,50);
  oval(24,18,10,10,'#fff3be33');oval(24,18,7,7,'#fff6c8');
  // Snowy stone temple steps foreground
  box(0,68,128,28,'#9bb8d4');
  for(let y=68;y<96;y+=9){box(0,y,128,2,'#dff4ff');box(0,y+2,128,1,'#7191b5');}
  // Gnarled winter plum branch & crimson blossoms on right
  line(128,58,92,38,'#3a2538');line(128,59,92,39,'#5c3a4d');
  line(106,46,112,26,'#3a2538');line(100,42,88,30,'#3a2538');
  for(const [px,py] of [[92,38],[88,30],[112,26],[104,35],[118,36],[98,46]]){
    oval(px,py,4,4,ink);oval(px,py,3,3,'#e63946');oval(px-1,py-1,1,1,'#ff9ebb');dot(px,py,'#fff3b0');
  }
  // Adorable large shaded white jade rabbit hopping gently
  const hop=round(Math.abs(sin(t*2.4))*2.5);
  oval(54,82,20,4,'#5d7ea6');
  // Fluffy tail
  oval(37,71-hop,6,6,ink);oval(37,71-hop,5,5,'#d9eaf7');oval(36,70-hop,3,3,W.WHITE);
  // Ears with pink inner lining
  for(const [ex,tilt] of [[47,-2],[60,3]]){
    oval(ex+tilt,32-hop,5,13,ink);oval(ex+tilt,32-hop,4,12,'#d9eaf7');
    oval(ex+tilt-1,31-hop,3,11,W.WHITE);oval(ex+tilt,33-hop,2,8,'#ff9ebb');
  }
  // Round body + head
  oval(54,67-hop,16,14,ink);oval(54,67-hop,15,13,'#d5e6f5');oval(53,65-hop,13,11,W.WHITE);
  oval(54,49-hop,14,12,ink);oval(54,49-hop,13,11,'#d9eaf7');oval(53,47-hop,11,9,W.WHITE);
  // Sparkling eyes + pink cheeks + cute nose
  for(const ex of [48,60]){
    oval(ex,49-hop,2,3,ink);dot(ex-1,48-hop,'#fff');
  }
  oval(44,53-hop,3,2,'#ff8fab');oval(64,53-hop,3,2,'#ff8fab');
  dot(54,51-hop,'#e66882');
  // Cozy knitted red scarf with hanging tail
  tile(41,57-hop,26,6,ink);box(42,58-hop,24,4,'#d62828');box(43,58-hop,22,1,'#ff758f');
  tile(57,61-hop,7,11,ink);box(58,62-hop,5,9,'#d62828');box(58,68-hop,5,2,'#ffd166');
  // Rabbit holding glowing red lantern on right paw
  line(66,64-hop,82,54-hop,'#a66332');line(66,63-hop,82,53-hop,'#e09c5c');
  W.lantern(82,66-hop,7,t,2.2,54-hop);
  for(let i=0;i<36;i++)dot((noise(i)*128+sin(t+i)*3)%128,(noise(i+44)*96+t*10)%96,'#ffffffcc');
}

// 11. 几项面向读者的调查 — Sunlit desk with wooden clipboard, animated checkmarks, magnifying glass & 3D bar chart
function reader_surveys(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.windowBg(t,'day');
  W.desk(62,true);
  W.plant(112,56,t);
  // Wooden clipboard with animated checkmarks on left
  oval(34,82,22,5,'#823f49');
  tile(12,18,44,62,ink);tile(13,19,42,60,'#a65d46');tile(14,20,40,58,'#d4865a');
  tile(17,24,34,51,ink);tile(18,25,32,49,W.WHITE);
  tile(24,14,20,8,ink);box(25,15,18,6,'#52719e');box(27,16,14,2,'#a8c4eb');
  const step=floor(t*1.6)%5;
  for(let i=0;i<4;i++){
    const y=31+i*10,ok=step>i;
    tile(21,y,7,7,ink);box(22,y+1,5,5,ok?'#087b61':'#e2e8f0');
    if(ok){line(22,y+3,24,y+5,'#fff');line(24,y+5,27,y+1,'#fff');}
    box(31,y+1,16,2,'#64748b');box(31,y+4,11,1,'#a3b5cc');
  }
  // 3D pastel bar chart card in center-right
  oval(80,82,22,4,'#823f49');
  tile(60,34,42,46,ink);tile(61,35,40,44,W.WHITE);
  box(64,73,34,2,ink);
  const cols=[['#3457d5','#6c8cff'],['#16a394','#5eead4'],['#f59e0b','#fde047'],['#ec4899','#f9a8d4']];
  [22,32,26,36].forEach((mh,i)=>{
    const h=round(mh*(.72+.28*sin(t*2+i)));
    const bx=66+i*8,by=73-h;
    tile(bx,by,7,h,ink);box(bx+1,by+1,5,h-2,cols[i][0]);box(bx+1,by+1,2,h-2,cols[i][1]);
  });
  // Gleaming magnifying glass sweeping over chart
  const mx=82+round(cos(t*1.6)*6),my=50+round(sin(t*1.6)*4);
  line(mx+6,my+6,mx+14,my+14,ink);line(mx+7,my+6,mx+14,my+13,'#a85d46');
  oval(mx,my,9,9,ink);oval(mx,my,7,7,'#ffcb52');oval(mx,my,5,5,'#bdf0fa');
  box(mx-3,my-3,3,1,'#fff');dot(mx-3,my-2,'#fff');
}

// 12. 欢迎向唯我学社投稿！ — Flowering meadow hill at sunset, vintage red postbox & winged sealed letter flying in
function call_for_submissions(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#5584c4','#75a6d9','#9ac8e6','#cae4dc','#f7e1b5','#ffc696'],62);
  W.clouds(t,10,5,'#fff4db','#ffc8aa',1.3);
  W.hills(52,[[4,.08,1,'#6ba37a','#91c794'],[5,.06,2.8,'#3f8259','#6cb575']]);
  // Tiny swaying wildflowers on meadow
  for(let i=0;i<14;i++){
    const fx=6+i*9,fy=72+round(noise(i)*18);
    dot(fx,fy,i%3===0?'#ff6b8b':i%3===1?'#ffdf6b':'#ffffff');
    box(fx,fy+1,1,3,'#25593f');
  }
  // Vintage red pillar postbox on right
  oval(94,85,18,4,'#254f3a88');
  tile(84,36,20,48,ink);box(85,37,18,46,'#b81d2c');box(86,37,11,45,'#e63946');box(87,39,3,40,'#ff7b82');
  oval(94,37,12,6,ink);oval(94,37,10,5,'#e63946');oval(92,35,6,2,'#ff9494');
  tile(87,44,14,5,ink);box(88,45,12,3,'#38101c');box(88,44,12,1,'#ffd166');
  tile(89,54,10,10,ink);box(90,55,8,8,W.CREAM);box(91,57,6,1,'#64748b');box(91,60,4,1,'#64748b');
  // Little golden flag popping up
  box(104,42,3,12,ink);box(105,42,6,5,ink);box(106,43,4,3,'#ffcb52');
  // Cute winged cream envelope with crimson wax seal flying toward slot!
  const u=(t*.42)%1,ex=10+round(u*66),ey=34+round(sin(t*4.5)*5-sin(u*PI)*10);
  const flap=round(sin(t*12)*3);
  // Wings
  oval(ex-2,ey+2-flap,6,3,ink);oval(ex-2,ey+2-flap,5,2,W.WHITE);
  oval(ex+22,ey+2-flap,6,3,ink);oval(ex+22,ey+2-flap,5,2,W.WHITE);
  // Envelope body
  tile(ex,ey,22,15,ink);tile(ex+1,ey+1,20,13,W.CREAM);
  line(ex+2,ey+2,ex+11,ey+9,'#c7a982');line(ex+19,ey+2,ex+11,ey+9,'#c7a982');
  oval(ex+11,ey+8,3,3,ink);oval(ex+11,ey+8,2,2,'#e63946');dot(ex+10,ey+7,'#ff9ebb');
  W.glint(ex-6,ey+10,2);W.glint(64,18,2+round(sin(t*3)));
}

// 13. 历史文章合集 — Cozy sunlit wooden library alcove, colorful books, rolling ladder, glowing banker's lamp & dust motes
function history_collection(g,t){
  const W=wwTools(g),{box,dot,oval,tile}=W.p,ink=W.INK;
  // Warm mahogany bookshelf background
  box(0,0,128,96,'#2d1a26');
  box(4,4,120,62,'#452630');
  for(const sy of [23,43,63]){
    box(4,sy,120,4,ink);box(5,sy+1,118,2,'#9c5b44');box(5,sy+1,118,1,'#e09b63');
  }
  const palette=[['#c9384a','#f2727d'],['#366899','#6ea4d6'],['#2a8f7b','#5cd4b8'],['#d49b35','#ffe07d'],['#7c4ca8','#b98be0'],['#c76238','#f59b67']];
  for(let row=0;row<3;row++){
    let x=8;
    for(let i=0;i<14;i++){
      const w=6+round(noise(row*17+i)*3),h=13+round(noise(row*29+i)*5);
      const y=23+row*20-h,[c1,c2]=palette[(row*7+i)%palette.length];
      tile(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,c1);box(x+1,y+1,2,h-2,c2);
      box(x+1,y+4,w-2,1,'#ffe8a3aa');
      x+=w;if(x>114)break;
    }
  }
  // Rolling wooden ladder leaning on right
  const lx=92+round(sin(t*.7)*4);
  box(lx,4,3,62,ink);box(lx+1,4,1,62,'#d48c59');
  box(lx+14,4,3,62,ink);box(lx+15,4,1,62,'#d48c59');
  for(let y=12;y<62;y+=9){box(lx+2,y,13,2,ink);box(lx+2,y,13,1,'#f2b97e');}
  // Sunlit oak reading desk foreground + glowing green banker's lamp + open chronicle
  W.desk(66,true);
  W.lamp(26,40,'#1c7c54','#52d197',t);
  oval(64,82,28,5,'#7a3846');
  tile(40,68,48,16,ink);tile(41,69,46,14,'#d9be94');tile(42,69,44,12,W.CREAM);
  box(63,69,2,13,'#b89b72');
  box(66,70,3,13,'#e63946'); // crimson ribbon bookmark
  for(let i=0;i<3;i++){box(46,72+i*3,14,1,'#6d564c');box(70,72+i*3,13,1,'#6d564c');}
  // Diagonal sunbeam & drifting golden dust motes
  for(let y=0;y<96;y++)box(108-y*.65,y,14,1,'#fff6cc1c');
  for(let i=0;i<16;i++){
    const dx=(18+i*19+round(t*4))%108,dy=12+((i*17+round(sin(t+i)*5))%70);
    dot(dx,dy,'#fff3b0cc');
  }
}

// 14. 地理｜高中地理二三事 — Sunlit explorer's desk, spinning Earth globe in brass meridian, topo map & brass compass
function geography_notes(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.windowBg(t,'day');
  W.desk(62,true);
  // Unrolled topographic map on right
  oval(92,80,28,5,'#823f49');
  tile(64,62,56,22,ink);tile(65,63,54,20,'#f7ebd2');
  oval(88,73,16,7,'#d7e5c5');oval(88,73,10,4,'#a8cf97');oval(88,73,4,2,'#74b072');
  for(const [rx,ry] of [[74,69],[96,75],[108,68]]){oval(rx,ry,2,2,ink);dot(rx,ry,'#e63946');}
  tile(61,61,5,24,ink);box(62,62,3,22,'#d48a59');
  tile(118,61,5,24,ink);box(119,62,3,22,'#d48a59');
  // Detailed spinning pixel Earth globe in curved brass meridian & mahogany base on left
  oval(36,80,18,5,'#7a3846');
  tile(24,74,24,6,ink);box(25,75,22,4,'#8d463c');box(27,75,16,1,'#e89c68');
  box(34,63,4,12,ink);box(35,64,2,10,'#d99d43');
  // Brass meridian arc
  for(let a=-100;a<=100;a+=8){
    const r=a*PI/180;
    box(36+round(cos(r)*23),40+round(sin(r)*23),3,3,ink);
    dot(37+round(cos(r)*23),41+round(sin(r)*23),'#ffcf59');
  }
  oval(36,40,20,20,ink);oval(36,40,19,19,'#2374ab');
  for(let j=-17;j<=17;j++){
    const sp=round(Math.sqrt(Math.max(0,18*18-j*j)));
    for(let i=-sp;i<=sp;i++){
      const lon=i*.13+t*.85,lat=j*.12;
      if(sin(lon)*cos(lat)+cos(lon*1.6+lat)>.42)dot(36+i,40+j,j<-11?'#eef8ff':i<0?'#63c18c':'#3b9c71');
      if(sin(lon*1.4-lat*2.1)>.84)dot(36+i,40+j,'#ffffffcc');
    }
  }
  oval(29,32,4,3,'#ffffff55');
  // Brass pocket compass in foreground
  oval(74,84,9,6,ink);oval(74,84,7,5,'#ffcb52');oval(74,84,5,3,W.WHITE);
  const ca=sin(t*1.6)*.5;
  line(74-round(cos(ca)*4),84-round(sin(ca)*2),74+round(cos(ca)*4),84+round(sin(ca)*2),'#e63946');
}

// 15. 化学｜晶体习题解答的技巧 — Sapphire crystal cavern bench, rotating 3D NaCl unit-cell lattice & faceted quartz clusters
function crystal_problem_tips(g,t){
  const W=wwTools(g),{box,dot,line,oval}=W.p,ink=W.INK;
  W.sky(['#0a1026','#111c3d','#1a2c59','#243e73','#2c4e82'],66);
  W.stars(t,40,56,'#cbf3f0','#5b84b8');
  box(0,66,128,30,'#1a243d');box(0,66,128,2,'#5e87b8');
  // Glowing quartz crystal clusters flanking left and right
  for(const [cx,cy,h,c1,c2] of [[14,76,24,'#7209b7','#c77dff'],[24,78,16,'#3a86ff','#90e0ef'],[112,76,26,'#3a86ff','#80ffdb'],[102,78,15,'#b5179e','#ff9ebb']]){
    for(let j=0;j<h;j++){
      const w=j<6?round(j*.75)+1:5;
      box(cx-w-1,cy-h+j,w*2+2,1,ink);
      box(cx-w,cy-h+j,w,1,c2);box(cx,cy-h+j,w,1,c1);
    }
  }
  // Radiant halo + rotating 3D NaCl crystal lattice in center
  oval(64,44,32,26,'#4cc9f01e');oval(64,44,20,17,'#72efdd26');
  const a=t*.65,b=.38,pts=[];
  for(let ix=-1;ix<=1;ix++)for(let iy=-1;iy<=1;iy++)for(let iz=-1;iz<=1;iz++){
    const x1=ix*cos(a)-iz*sin(a),z1=ix*sin(a)+iz*cos(a);
    const y2=iy*cos(b)-z1*sin(b),z2=iy*sin(b)+z1*cos(b);
    pts.push([64+round(x1*19),44+round(y2*18),z2,(ix+iy+iz)&1,ix,iy,iz]);
  }
  for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
    if(Math.abs(pts[i][4]-pts[j][4])+Math.abs(pts[i][5]-pts[j][5])+Math.abs(pts[i][6]-pts[j][6])===1)
      line(pts[i][0],pts[i][1],pts[j][0],pts[j][1],'#5c88b888');
  }
  pts.sort((u,v)=>u[2]-v[2]);
  for(const [x,y,,k] of pts){
    const r=k?3:4;
    oval(x,y,r+1,r+1,ink);oval(x,y,r,r,k?'#f72585':'#00b4d8');
    oval(x-1,y-1,r-1,r-1,k?'#ff8fab':'#90e0ef');dot(x-1,y-1,'#fff');
  }
  W.glint(36,20,2+round(sin(t*3)),'#90e0ef');W.glint(94,24,2+round(cos(t*3.2)),'#ff9ebb');
}

// 16. 化学｜关于杂化的解题技巧1 — Twilight violet chemistry bench, glowing 3D tetrahedral sp3 orbital lobes & glass flasks
function hybridization_tips_1(g,t){
  const W=wwTools(g),{box,dot,oval}=W.p,ink=W.INK;
  W.sky(['#140d2e','#201547','#2f1e63','#442b7d','#5d3d94'],64);
  W.stars(t,36,52,'#ffd6ff','#8e7cc3');
  W.desk(64,false);
  W.flask(18,56,'#ff6b9d','#ffc2d4',t);
  W.flask(110,56,'#4cc9f0','#bdf0fa',t+2);
  // Glowing radial aura & 3D shaded tetrahedral sp3 lobes floating above desk
  oval(64,42,34,26,'#9d4edd24');oval(64,42,20,18,'#72efdd26');
  const lobes=[
    [0,-22,'#2ec4b6','#9bf6ff'],
    [-22,12,'#3a86ff','#a8dadc'],
    [22,12,'#f72585','#ffafcc'],
    [0,17,'#ff9f1c','#ffef9f']
  ];
  for(const [dx,dy,c1,c2] of lobes){
    const s=1+sin(t*2.4+dx)*.07;
    for(let k=1;k<=5;k++){
      const lx=64+round(dx*k*.22*s),ly=42+round(dy*k*.22*s),r=1+round(k*1.5);
      oval(lx,ly,r+1,r+1,ink);
      oval(lx,ly,r,r,c1);
      oval(lx-1,ly-1,Math.max(1,r-2),Math.max(1,r-2),c2);
    }
  }
  oval(64,42,8,8,ink);oval(64,42,7,7,'#ff9f1c');oval(63,41,5,5,'#ffdf6b');oval(62,39,2,2,'#fff');
  for(let i=0;i<4;i++){
    const a=t*2.6+i*PI/2;
    const ex=64+round(cos(a)*34),ey=42+round(sin(a)*14);
    oval(ex,ey,2,2,'#fff4be');dot(ex,ey,'#fff');
  }
  W.glint(40,18,2+round(sin(t*4)));W.glint(88,20,2+round(cos(t*4)));
}

// 17. 加法原理和乘法原理的应用 — Candlelit indigo study desk, golden brass branching decision tree & 3D pixel dice
function addition_multiplication_principle(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#181833','#222247','#2e2e5c','#3d3b70'],64);
  W.stars(t,28,46);
  W.desk(64,false);
  // Warm flickering wax candle on left
  oval(16,78,10,3,'#24122b88');
  tile(11,58,10,20,ink);box(12,59,8,18,W.CREAM);box(13,59,3,17,W.WHITE);
  const fl=round(sin(t*7));
  oval(16,52,24,20,'#ffbe331a');oval(16,52,13,12,'#ffbe3333');
  oval(16+fl,53,3,5,'#ff8c32');oval(16,53,2,3,'#ffe58f');dot(16,54,'#fff');
  // Ornate brass branching decision tree with illuminated glass bead nodes
  const root=[38,44],mid=[[62,24],[62,60]],leaf=[[88,14],[88,32],[88,50],[88,68]];
  const act=floor(t*1.6)%4,am=mid[act<2?0:1],al=leaf[act];
  for(const m of mid){line(root[0],root[1],m[0],m[1],'#b0936d');line(root[0],root[1]+1,m[0],m[1]+1,'#5e4c3e');}
  [[0,0],[0,1],[1,2],[1,3]].forEach(([mi,li])=>{line(mid[mi][0],mid[mi][1],leaf[li][0],leaf[li][1],'#b0936d');});
  line(root[0],root[1],am[0],am[1],'#ffd166');line(root[0],root[1]+1,am[0],am[1]+1,'#ff9f1c');
  line(am[0],am[1],al[0],al[1],'#72efdd');line(am[0],am[1]+1,al[0],al[1]+1,'#38bdf8');
  function node(x,y,r,lit,c1,c2){
    if(lit)oval(x,y,r+4,r+4,c2+'44');
    oval(x,y,r+1,r+1,ink);oval(x,y,r,r,lit?c1:'#4f5d75');oval(x-1,y-1,Math.max(1,r-2),Math.max(1,r-2),lit?c2:'#8d99ae');dot(x-1,y-1,'#fff');
  }
  node(root[0],root[1],6,true,'#3457d5','#7ea4ff');
  for(const m of mid)node(m[0],m[1],5,m===am,'#f59e0b','#fde047');
  for(const l of leaf)node(l[0],l[1],5,l===al,'#10b981','#6ee7b7');
  // Pair of richly shaded 3D ivory-and-crimson dice on right
  oval(111,82,16,4,'#24122b88');
  for(const [dx,dy,pips] of [[98,66,[[3,3],[11,3],[7,7],[3,11],[11,11]]],[109,72,[[4,4],[10,10],[4,10]]]]){
    tile(dx,dy,16,16,ink);tile(dx+1,dy+1,14,14,'#e8d5b7');tile(dx+1,dy+1,12,12,W.WHITE);
    for(const [px,py] of pips)box(dx+px,dy+py,2,2,'#d62828');
  }
  W.glint(al[0]+8,al[1]-4,2);
}

// 18. 化学｜从初中的行星模型到薛定谔方程 上上 — Golden brass Bohr orrery dissolving into radiant quantum electron cloud
function planetary_to_schrodinger_1(g,t){
  const W=wwTools(g),{box,dot,oval}=W.p,ink=W.INK;
  for(let x=0;x<128;x++){
    box(x,0,1,96,x<48?'#0b1530':x<72?'#14153d':x<96?'#1d1145':'#160b36');
  }
  W.stars(t,54,94,'#fff4cc','#6c8cbf');
  // Left: gleaming brass Bohr planetary atom / orrery
  oval(34,48,26,26,'#ffbe3314');
  for(const [rx,ry,c] of [[24,24,'#c98f3a'],[23,23,'#ffcb52'],[16,16,'#b57a30'],[15,15,'#ffe082']]){
    for(let a=0;a<64;a++){const th=a*PI*2/64;dot(34+round(cos(th)*rx),48+round(sin(th)*ry),c);}
  }
  oval(34,48,7,7,ink);oval(34,48,6,6,'#f77f00');oval(33,47,4,4,'#ffdf6b');dot(32,45,'#fff');
  for(const [r,spd,col,hi] of [[15,2.2,'#00b4d8','#90e0ef'],[23,-1.5,'#2ec4b6','#cbf3f0'],[23,-1.5+PI,'#ff6b8b','#ffc2d4']]){
    const ex=34+round(cos(t*spd)*r),ey=48+round(sin(t*spd)*r);
    oval(ex,ey,3,3,ink);oval(ex,ey,2,2,col);dot(ex-1,ey-1,hi);
  }
  // Golden energy bridge streams dissolving rightward
  for(let i=0;i<3;i++)for(let x=52;x<84;x+=2){
    const y=48+(i-1)*12+round(sin(x*.2-t*3+i)*4);
    dot(x,y,x<66?'#ffd166':'#c77dff');
  }
  // Right: radiant violet-cyan Schrodinger quantum probability cloud
  oval(94,48,28,24,'#7209b728');oval(94,48,18,16,'#4cc9f02a');oval(94,48,9,9,'#f7258533');
  for(let i=0;i<180;i++){
    const a=noise(i*3.7)*PI*2+t*.25,rad=(noise(i*7.1)+noise(i*13.3))*14;
    const x=94+round(cos(a)*rad*1.1),y=48+round(sin(a)*rad);
    const c=rad<8?'#ffffff':rad<14?'#72efdd':rad<20?'#e0aaff':'#7b2cbf';
    dot(x,y,c);
  }
  W.glint(94,48,3+round(sin(t*3)),'#e0aaff','#fff');
  W.glint(80,26,2+round(cos(t*4)),'#72efdd');W.glint(108,68,2+round(sin(t*3.5)),'#ffafcc');
}

// 19. 物理竞赛初体验 反射与折射 — Dark-wood optical bench, brass laser emitter, faceted glass prism & glowing rainbow spectrum
function physics_olympiad_optics(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#0a0f24','#111936','#182348','#22305c'],64);
  W.stars(t,30,48);
  W.desk(64,false);
  // Brass optical emitter on left
  oval(16,74,10,3,'#20102888');
  box(14,56,4,18,ink);box(15,57,2,16,'#d49b35');
  tile(4,48,20,10,ink);box(5,49,18,8,'#4a5b7a');box(5,49,18,2,'#9db4d4');
  box(22,50,3,6,'#ffcb52');
  // Luminous white beam + faint reflected beam bouncing downward
  line(25,52,48,46,'#ffffff44');line(25,53,48,47,'#ffffff');line(25,54,48,48,'#bae6fd');
  line(48,47,28,74,'#bae6fd55');
  // Faceted glass triangular prism on oak pedestal
  oval(64,74,24,4,'#20102888');
  tile(42,68,44,6,ink);box(43,69,42,4,'#8f544a');box(45,69,36,1,'#e69e6c');
  for(let y=18;y<=68;y++){
    const hw=round((y-18)*.46);
    box(64-hw,y,hw*2,1,'#38bdf838');
    if(hw>4)box(64-hw+2,y,3,1,'#e0f7ff55');
  }
  line(64,18,41,68,'#e0f7ff');line(64,18,87,68,'#7dd3fc');line(41,68,87,68,'#38bdf8');
  // Internal beam + vivid 6-band glowing rainbow dispersion
  line(48,47,76,48,'#ffffffaa');
  const cols=['#ff4d6d','#ff9f1c','#ffdf40','#38d9a9','#4cc9f0','#9d4edd'];
  const wave=round(sin(t*2.6)*1.2);
  cols.forEach((c,i)=>{
    for(let k=0;k<3;k++)line(74,45+i*1.2,126,28+i*9+k+wave,c);
  });
  for(let i=0;i<10;i++)dot(82+(i*5+round(t*14))%44,34+round(noise(i)*40),'#ffffffaa');
  W.glint(48,47,2+round(sin(t*4)),'#fff');
}

// 20. 杂谈｜关于初入高中的迷茫 — Poetic twilight hill, student silhouette with backpack, wooden signpost & shooting star
function high_school_confusion(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#161738','#272757','#463b73','#784e82','#b56982','#e8967c','#ffd099'],64);
  W.stars(t,44,44);
  // Sweeping golden shooting star
  const sp=(t*.55)%2.2;
  if(sp<1){
    const sx=18+round(sp*96),sy=10+round(sp*22);
    line(sx,sy,sx-16,sy-4,'#fff4be66');line(sx,sy,sx-8,sy-2,'#fff8d6');dot(sx,sy,'#fff');
  }
  // Distant twilight town lights along horizon
  W.hills(52,[[5,.06,1,'#322a52',0],[4,.1,3.4,'#221f3d',0]]);
  for(let i=0;i<16;i++)dot(6+i*8,60+round(noise(i)*6),sin(t*2+i)>-.2?'#ffd573':'#ff9f5a');
  // Foreground grassy twilight hill
  oval(64,96,78,30,'#171b30');oval(64,96,76,28,'#1f2842');
  // Detailed wooden crossroads signpost
  box(82,36,5,40,ink);box(83,37,3,38,'#8d553e');box(83,37,1,37,'#c98359');
  tile(68,40,28,7,ink);box(69,41,26,5,'#e09f5a');box(70,41,24,2,'#ffd18a');
  tile(75,50,27,7,ink);box(76,51,25,5,'#64a6bd');box(77,51,23,2,'#a8e0f0');
  // High-school student in white shirt & backpack gazing at stars
  oval(48,80,10,3,'#0e122488');
  box(45,73,3,8,ink);box(49,73,3,8,ink);
  tile(43,59,11,15,ink);box(44,60,9,13,'#eef4fc');box(44,60,4,12,'#cbd8eb');
  tile(39,61,6,11,ink);box(40,62,4,9,'#3a506b');box(40,62,2,4,'#5c7fa3');
  oval(49,54,5,5,ink);oval(49,54,4,4,'#24223c');box(52,53,2,2,'#ffe0c2');
  // Firefly / twilight glints
  W.glint(24,30,2+round(sin(t*3)));W.glint(106,36,2+round(cos(t*2.8)));
}

// 21. 关于复赛，我想说 — Late-night desk by starry window, oscilloscope, gleaming Olympiad medal on red ribbon & coffee mug
function about_semifinals(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.windowBg(t,'night');
  W.desk(62,false);
  W.mug(102,62,'#d9534f','#ff8a80',t);
  // Teal oscilloscope screen on left
  oval(34,76,26,4,'#1d0f2688');
  tile(10,32,48,42,ink);tile(12,34,44,38,'#4f607d');tile(14,36,40,30,'#0c2730');
  for(let x=15;x<53;x++)box(x,51+round(sin(x*.28+t*4.2)*8+cos(x*.12)*3),1,2,'#3ef2c5');
  for(let i=0;i<3;i++)box(16+i*8,68,5,2,i===0?'#ff6b6b':'#ffd166');
  // Open physics notebook + gleaming Olympiad gold medal on crimson silk ribbon
  oval(78,80,22,5,'#1d0f2688');
  tile(58,64,40,20,ink);tile(59,65,38,18,W.CREAM);box(77,65,2,18,'#c4ad8d');
  // Ribbon & large outlined medal resting heroically
  line(70,18,78,42,'#a4161a');line(71,18,79,42,'#e5383b');line(72,18,80,42,'#e5383b');
  line(88,18,80,42,'#a4161a');line(87,18,79,42,'#e5383b');line(86,18,78,42,'#ff6b6b');
  oval(79,52,15,15,ink);oval(79,52,13,13,'#d98a1e');oval(79,52,11,11,'#ffcb47');
  oval(79,52,8,8,'#e59a24');oval(79,52,6,6,'#ffe680');
  // Animated specular sheen sweep across medal
  const sw=round(sin(t*2.4)*6);
  box(78+sw,44,2,16,'#fffef5aa');
  W.glint(79,52,3+round(sin(t*3.5)));W.glint(62,38,2);
}

// 22. 第39届物理竞赛预赛 — Sunlit classroom desk, cream exam paper with animated red checks, brass stopwatch & Newton's cradle
function physics_olympiad_39_prelim(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.windowBg(t,'day');
  W.desk(60,true);
  // Crisp exam paper on left with red checkmarks animating
  oval(34,82,25,5,'#823f49');
  tile(10,36,48,48,ink);tile(11,37,46,46,'#e8dcc4');tile(12,37,44,44,W.WHITE);
  box(16,42,24,3,'#3457d5');
  const checks=floor(t*1.4)%5;
  for(let i=0;i<4;i++){
    const y=50+i*8;
    box(16,y,24,2,'#64748b');box(16,y+3,17,1,'#94a3b8');
    if(checks>i){line(44,y+1,46,y+4,'#e63946');line(46,y+4,51,y-2,'#e63946');}
  }
  // Animated 5-ball Newton's cradle in center-right
  oval(88,74,24,4,'#823f49');
  tile(66,68,44,6,ink);box(67,69,42,4,'#7a4138');box(68,69,40,1,'#e89c68');
  box(69,34,3,35,ink);box(70,35,1,33,'#cbd5e1');
  box(104,34,3,35,ink);box(105,35,1,33,'#cbd5e1');
  box(69,32,38,3,ink);box(70,33,36,1,'#f1f5f9');
  const sw=sin(t*3.2);
  for(let i=0;i<5;i++){
    const ax=76+i*6;
    const ang=i===0&&sw<0?sw*.65:i===4&&sw>0?sw*.65:0;
    const bx=ax+round(sin(ang)*24),by=35+round(cos(ang)*24);
    line(ax,35,bx,by,'#94a3b8');
    oval(bx,by,3,3,ink);oval(bx,by,2,2,'#94a3b8');dot(bx-1,by-1,'#fff');
  }
  // Brass pocket stopwatch in foreground right
  oval(104,78,12,12,ink);oval(104,78,10,10,'#e09b32');oval(104,78,8,8,W.WHITE);
  box(101,64,6,3,ink);box(102,65,4,1,'#ffd166');
  const a=t*2.4;
  line(104,78,104+round(sin(a)*6),78-round(cos(a)*6),'#e63946');dot(104,78,ink);
}

// 23. 物理｜关于高中物理竞赛（一） — Leafy sunlit window desk, classic physics book stack, Newton's apple & glowing Edison bulb
function physics_olympiad_intro_1(g,t){
  const W=wwTools(g),{box,dot,oval,tile}=W.p,ink=W.INK;
  W.windowBg(t,'day');
  W.desk(62,true);
  W.plant(16,58,t);
  // Stack of 3 thick hardcover classic physics textbooks
  oval(58,82,30,5,'#823f49');
  W.bookStack(32,80,[
    [52,12,'#284b7a','#ffd166','#4e7bb8'],
    [48,11,'#b8293d','#ffe8a3','#eb5769'],
    [44,10,'#1f7a6d','#ffe8a3','#48b8a4']
  ]);
  // Glossy shaded red Newton apple on top of stack
  const ay=41+round(sin(t*2.6)*1.2);
  oval(54,47,8,2,'#144a4288');
  oval(54,ay,7,6,ink);oval(54,ay,6,5,'#c92434');oval(52,ay-1,4,4,'#f04856');
  box(50,ay-3,2,2,'#ffb3ba');box(54,ay-8,1,3,'#5c3a28');oval(57,ay-7,3,1,'#4eb862');
  // Floating warm glowing vintage glass Edison lightbulb on right
  const gy=34+round(sin(t*2)*2),glow=sin(t*3)>-.3;
  oval(100,gy,18,18,glow?'#ffe06630':'#ffe0661a');
  oval(100,gy,12,12,ink);oval(100,gy,11,11,glow?'#ffd54f':'#f2b94b');
  oval(98,gy-2,7,7,'#fff4b8');box(95,gy-6,3,3,'#fff');
  tile(95,gy+11,10,7,ink);box(96,gy+12,8,5,'#7f8fa6');box(96,gy+14,8,1,'#353b48');
  for(let a=0;a<6;a++){
    const r=a*PI/3+t*.5;
    W.glint(100+round(cos(r)*17),gy+round(sin(r)*17),glow?2:1);
  }
}

// 24. 杂谈｜浅谈写字的那些事 — Serene Chinese scholar desk, Xuan paper 米字格, animated brush strokes, inkstone & red seal
function about_handwriting(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  // Warm sunlit bamboo blinds backdrop + wood desk
  ['#d8cba8','#e4d8b8','#efe5c9','#f7efd8'].forEach((c,i)=>box(0,i*12,128,12,c));
  for(let y=2;y<48;y+=4)box(0,y,128,1,'#b8a57d88');
  W.desk(48,true);
  // Xuan rice paper sheet with delicate crimson 米字格 grid
  oval(48,88,36,4,'#7a3846');
  tile(14,16,66,70,ink);tile(15,17,64,68,'#fffdf5');
  box(22,24,50,50,'#fffdf5');
  line(22,24,72,24,'#e06d6d');line(22,74,72,74,'#e06d6d');
  line(22,24,22,74,'#e06d6d');line(72,24,72,74,'#e06d6d');
  for(let i=26;i<70;i+=4){dot(47,i,'#f2b3b3');dot(i,49,'#f2b3b3');dot(i,i+2,'#f2b3b3');dot(i,96-i,'#f2b3b3');}
  // Animated calligraphy brush writing strokes of 「文」 (holds complete character smoothly)
  const u=(t+2.6)%6;
  oval(47,32,3,2,'#1a1a26');
  box(30,39,Math.min(34,round(Math.min(1,u/.8)*34)),3,'#1a1a26');
  if(u>.6)for(let i=0;i<Math.min(26,round((u-.6)*32));i++)box(55-round(i*.85),42+i,3,2,'#1a1a26');
  if(u>1.4)for(let i=0;i<Math.min(24,round((u-1.4)*28));i++)box(38+round(i*1.05),44+i,3,2,'#1a1a26');
  // Bamboo calligraphy brush resting/moving
  const bx=u<2.6?54+round(sin(t*3)*5):86,by=u<2.6?48+round(cos(t*3)*4):36;
  line(bx,by,bx+16,by-20,ink);line(bx+1,by,bx+17,by-20,'#d4a359');line(bx+2,by-1,bx+18,by-21,'#ffe09e');
  oval(bx-1,by+2,2,3,'#1a1a26');
  // Carved stone inkstone with glossy ink pool + crimson seal stamp + celadon brush rest
  oval(104,76,16,5,'#7a3846');
  tile(88,52,32,24,ink);tile(90,54,28,20,'#3e4257');tile(93,57,22,14,'#151722');
  box(96,59,6,2,'#6b7aa1');
  tile(92,26,16,16,ink);tile(93,27,14,14,'#c1121f');
  box(96,30,8,8,'#fffdf5');box(98,32,4,4,'#c1121f');
  oval(98,84,9,3,ink);oval(98,84,8,2,'#74c69d');oval(96,83,4,1,'#d8f3dc');
}

// 25. 杂谈｜“双减”带给我们的思考 — Bright pastel sky & rooftops, golden brass scales weighing books vs paper airplane & kite
function double_reduction_thoughts(g,t){
  const W=wwTools(g),{box,dot,line,oval,tile}=W.p,ink=W.INK;
  W.sky(['#5ba4e6','#78bcf0','#9fd4f7','#c7e8fa','#eaf6fd','#fff5db'],74);
  W.clouds(t,10,5,'#ffffff','#d7ebfa',1.2);
  W.hills(66,[[4,.08,1,'#7ab893','#a4d4b4']]);
  box(0,78,128,18,'#4f8f6f');
  // Ornate gleaming golden brass balance scale
  const tilt=round(sin(t*1.6)*6);
  oval(64,87,24,4,'#2c594288');
  tile(48,80,32,7,ink);box(49,81,30,5,'#b87c32');box(52,81,22,2,'#ffe496');
  box(61,26,6,55,ink);box(62,27,4,53,'#d99c3e');box(63,27,2,52,'#ffdf7e');
  oval(64,25,5,5,ink);oval(64,25,4,4,'#ffcf52');dot(63,24,'#fff');
  // Rocking beam & hanging brass pans
  line(24,34+tilt,104,34-tilt,ink);line(24,35+tilt,104,35-tilt,'#ffcf52');line(24,36+tilt,104,36-tilt,'#b87c32');
  for(const [px,py] of [[24,36+tilt],[104,36-tilt]]){
    line(px,py,px-12,py+24,'#64748b');line(px,py,px+12,py+24,'#64748b');
    oval(px,py+25,15,4,ink);oval(px,py+25,14,3,'#e09a36');oval(px,py+24,11,1,'#ffe496');
  }
  // Left pan: stack of heavy colorful textbooks
  W.bookStack(13,59+tilt,[
    [22,6,'#3457d5','#ffd166','#6c8cff'],
    [20,6,'#d62828','#ffe8a3','#f06565'],
    [18,5,'#1f7a6d','#ffe8a3','#52c4b0']
  ]);
  // Right pan: crisp paper airplane soaring upward + colorful fluttering kite!
  const ax=102+round(sin(t*2.4)*4),ay=42-tilt-round(cos(t*2.4)*3);
  line(ax-10,ay+4,ax+10,ay-6,ink);line(ax+10,ay-6,ax+3,ay+8,ink);line(ax-10,ay+4,ax+3,ay+8,ink);
  for(let i=0;i<10;i++)line(ax-9+i,ay+4-round(i*.4),ax+9,ay-5,'#ffffff');
  line(ax-4,ay+4,ax+8,ay-4,'#93c5fd');
  // Floating tiny kite in top right sky
  const kx=108+round(sin(t*2)*3),ky=14+round(cos(t*2)*2);
  oval(kx,ky,5,6,ink);oval(kx,ky,4,5,'#ff6b8b');box(kx-3,ky,7,1,'#ffd166');box(kx,ky-4,1,9,'#ffd166');
  line(kx,ky+6,kx-6,ky+14,'#fff');
}

// 26. 语文｜剑走偏锋-文言文作文的利与弊 — Celadon ink-wash misty mountains, unrolling bamboo-slip scroll & crimson seal
function classical_chinese_essay(g,t){
  const W=wwTools(g),{box,dot,oval,tile}=W.p,ink=W.INK;
  W.sky(['#d7e5e0','#e4eee9','#eef4f0','#f7f9f5'],64);
  // Subtle red sun disc & misty layered ink-wash peaks
  oval(98,22,11,11,'#e88b8244');oval(98,22,7,7,'#e36d6688');
  for(let x=0;x<128;x++){
    const h1=round(46+sin(x*.05)*10+cos(x*.11)*5);
    box(x,h1,1,96-h1,'#9ab0ac');
    const h2=round(60+sin(x*.07+2)*8+cos(x*.15)*4);
    box(x,h2,1,96-h2,'#5d7678');
    const h3=round(74+sin(x*.09+4)*5);
    box(x,h3,1,96-h3,'#354d54');
  }
  // Mist bands drifting slowly across mountains
  for(let i=0;i<4;i++)oval(((i*40+round(t*4))%160)-16,58+i*7,28,4,'#f5f9f677');
  // Unrolling tied ancient bamboo-slip scroll (竹简) in foreground
  const slips=7+round((sin(t*1.2)+1)*1.8);
  oval(18+slips*4,80,slips*4+6,4,'#25363b66');
  for(let i=0;i<slips;i++){
    const sx=16+i*8;
    tile(sx,16,7,62,ink);box(sx+1,17,5,60,'#c99450');box(sx+1,17,3,60,'#e8be74');box(sx+2,18,1,58,'#fce1a6');
    // Silk binding cords
    box(sx,26,7,2,'#6e3b2b');box(sx,64,7,2,'#6e3b2b');
    // Vertical classical ink brushstrokes
    for(let j=0;j<5;j++)if((i+j)%3!==0)box(sx+2,32+j*6,2,3,'#262230');
  }
  // Vivid vermilion carved seal stamp on bottom-right
  tile(104,58,15,15,ink);tile(105,59,13,13,'#c1121f');
  box(107,61,9,9,'#f7f9f5');box(109,63,2,5,'#c1121f');box(112,63,3,2,'#c1121f');box(112,66,3,2,'#c1121f');
  W.glint(98,22,2+round(sin(t*2.4)),'#fff');
}

// 27. 关于这个公众号的一些Q&A — Cozy mint studio desk, glowing green articulated lamp, potted plant & floating Q/A cards
function wechat_mp_qa(g,t){
  const W=wwTools(g),{box,dot,oval,tile}=W.p,ink=W.INK;
  W.sky(['#d4f0e4','#e3f7ee','#effbf6','#f9fefa'],62);
  // Soft cozy wall shelf with little books & succulent
  box(8,20,38,3,ink);box(9,21,36,1,'#d48c59');
  W.bookStack(10,20,[[16,10,'#3457d5','#ffd166','#6c8cff']]);
  W.plant(36,12,t);
  W.desk(62,true);
  W.lamp(24,38,'#07a354','#52e396',t);
  W.mug(105,68,'#ffcb52','#fff0a8',t);
  // Floating outlined Q card (cream + emerald ?) and A card (WeChat green + typing lines)
  const qy=12+round(sin(t*2)*2),ay=38+round(cos(t*2)*2);
  tile(45,qy+2,35,27,'#265c4544');
  tile(44,qy,35,27,ink);tile(45,qy+1,33,25,W.WHITE);
  box(51,qy+26,5,3,ink);box(52,qy+25,3,3,W.WHITE);
  // Crisp pixel '?'
  box(57,qy+5,10,3,'#07c160');box(65,qy+8,3,4,'#07c160');box(60,qy+12,6,3,'#07c160');
  box(60,qy+15,3,3,'#07c160');box(60,qy+20,3,3,'#07c160');
  // Answer card
  tile(66,ay+2,38,25,'#1f543d44');
  tile(65,ay,38,25,ink);tile(66,ay+1,36,23,'#07c160');box(67,ay+2,34,3,'#38e089');
  box(92,ay+24,5,3,ink);box(93,ay+23,3,3,'#07c160');
  const typed=Math.min(22,round(((t+2.5)%4)*8));
  box(72,ay+7,22,2,W.WHITE);box(72,ay+12,16,2,'#c7f9db');
  if(typed)box(72,ay+17,typed,2,'#c7f9db');
  W.glint(41,22,2+round(sin(t*3.5)),'#07c160');W.glint(116,36,2+round(cos(t*3.2)));
}

const scenes={reopening,fireworks,greeting,host,survey,christmas,zhixu,quicktype,pixel,shandong_jiafen,daily_physics_2,daily_math_chem,sine_diff_squares,solar_terms_poems,zhongkao_jiayou,reader_group,newyear_blessing_2023,ningbo_math_2023,newyear_art_1,reader_surveys,call_for_submissions,history_collection,geography_notes,crystal_problem_tips,hybridization_tips_1,addition_multiplication_principle,planetary_to_schrodinger_1,physics_olympiad_optics,high_school_confusion,about_semifinals,physics_olympiad_39_prelim,physics_olympiad_intro_1,about_handwriting,double_reduction_thoughts,classical_chinese_essay,wechat_mp_qa};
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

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

// 27 unique pixel scenes for 唯我学社 articles.
function shandong_jiafen(g,t){
  const {box,dot,oval,tile}=pen(g);
  ['#8b1e3f','#b22843','#d9414e','#f06b57','#ff9d6c','#ffd18c'].forEach((c,i)=>box(0,i*16,128,16,c));
  for(let i=0;i<16;i++){
    const x=(i*19+round(t*6))%128,y=(i*29-round(t*14)+192)%96;
    dot(x,y,i%2?'#fff6b8':'#ffd56b');
  }
  // Golden koi leaping in an arc + lucky red envelope
  const ky=46+round(sin(t*2.4)*4);
  oval(54,ky,22,10,'#ff9838');oval(50,ky-2,16,6,'#ffca4b');oval(46,ky-3,8,3,'#fff0a8');
  box(72,ky-5,10,4,'#ff6d3b');box(75,ky+1,11,4,'#ff6d3b');box(79,ky-7,6,3,'#ffca4b');
  dot(39,ky-2,'#24192e');dot(40,ky-3,'#fff');
  tile(88,46,24,30,'#7b1627');tile(89,47,22,28,'#e53946');
  box(89,55,22,2,'#ffd166');oval(100,56,4,4,'#ffd166');dot(100,56,'#e53946');
  // Floating +10 sparkles
  const py=22+round(sin(t*3)*3);
  box(20,py+2,5,1,'#fff7c2');box(22,py,1,5,'#fff7c2');
  box(28,py,2,6,'#fff7c2');tile(32,py,5,6,'#fff7c2');box(33,py+1,3,4,'#d9414e');
  for(let x=0;x<128;x+=6)oval(x,90+round(sin(t*2+x*.2)*2),5,3,'#fff2cc66');
}

function daily_physics_2(g,t){
  const {box,dot,line,oval}=pen(g);
  box(0,0,128,96,'#1f3a44');
  for(let x=8;x<128;x+=12)box(x,0,1,96,'#284b57');
  for(let y=8;y<96;y+=12)box(0,y,128,1,'#284b57');
  box(4,4,120,88,'#1b333c');
  // Swinging pendulum on left
  box(14,12,34,3,'#d7c08e');
  const ang=sin(t*2.4)*.55,px=31+round(sin(ang)*36),py=15+round(cos(ang)*36);
  line(31,15,px,py,'#a7d8de');oval(px,py,6,6,'#ffb84d');oval(px-2,py-2,2,2,'#fff3c4');
  // Inclined plane + sliding block on right
  for(let i=0;i<44;i++)box(64+i,76-round(i*.7),1,round(i*.7)+2,'#4f7c8a');
  line(64,76,108,45,'#a7d8de');box(64,76,48,2,'#d7c08e');
  const u=(t*.45)%1,bx=100-round(u*30),by=44+round(u*21);
  box(bx-5,by-5,10,8,'#ff6f61');box(bx-4,by-4,8,2,'#ffa69e');
  line(bx,by,bx-12,by+8,'#ffe066');dot(bx-12,by+8,'#fff');
}

function daily_math_chem(g,t){
  const {box,dot,line,oval,tile}=pen(g);
  box(0,0,128,96,'#fdf8ec');
  for(let y=12;y<96;y+=10)box(0,y,128,1,'#e6edf7');
  box(16,0,1,96,'#f3b7b7');
  // Left: parabola graph
  line(24,72,64,72,'#445175');line(44,20,44,78,'#445175');
  for(let i=-16;i<=16;i++)dot(44+i,68-round(i*i*.16),'#3457d5');
  const mx=round(sin(t*2)*12);
  oval(44+mx,68-round(mx*mx*.16),2,2,'#e63946');
  // Right: glowing Erlenmeyer flask with rising bubbles
  box(88,24,10,16,'#8ecae6');
  for(let j=0;j<28;j++)box(88-round(j*.55),40+j,10+round(j*1.1),1,'#a8dadc');
  for(let j=12;j<27;j++)box(88-round(j*.52)+2,40+j,6+round(j*1.04),1,'#2ec4b6');
  box(85,22,16,3,'#457b9d');
  for(let i=0;i<5;i++){
    const by=62-((round(t*18)+i*11)%44),bx=93+round(sin(t*3+i)*4);
    oval(bx,by,2,2,by<40?'#cbf3f0':'#ffffff');
  }
  tile(22,14,22,6,'#ffd166');
}

function sine_diff_squares(g,t){
  const {box,dot,line,oval}=pen(g);
  box(0,0,128,96,'#171c36');
  for(let x=0;x<128;x+=16)box(x,0,1,96,'#232b52');
  for(let y=0;y<96;y+=16)box(0,y,128,1,'#232b52');
  line(0,48,128,48,'#4f5d95');line(26,10,26,86,'#4f5d95');
  // Unit circle on left
  for(let a=0;a<48;a++){const r=a*PI*2/48;dot(26+round(cos(r)*15),48+round(sin(r)*15),'#72efdd');}
  const th=t*1.6,ux=26+round(cos(th)*15),uy=48-round(sin(th)*15);
  line(26,48,ux,uy,'#ffd166');oval(ux,uy,2,2,'#ff6b6b');
  // Twin sine waves & product wave
  for(let x=46;x<124;x++){
    const p=(x-46)*.1+t*2;
    dot(x,48-round(sin(p)*22),'#4cc9f0');
    dot(x,48-round(sin(p*.5)*18),'#f72585');
    const sq=sin(p)*sin(p)-sin(p*.5)*sin(p*.5);
    box(x,48-round(sq*20),1,2,'#ffd166');
  }
}

function solar_terms_poems(g,t){
  const {box,dot,oval}=pen(g);
  // 4 vertical season strips: spring, summer, autumn, winter
  const bgs=['#fce8ef','#d8f3dc','#ffe8cc','#dfe7f5'];
  for(let s=0;s<4;s++)box(s*32,0,32,96,bgs[s]);
  // Spring: cherry branch & falling petals
  box(4,24,18,2,'#6b4438');oval(10,22,5,4,'#ff8fab');oval(19,24,4,4,'#ffb3c6');
  for(let i=0;i<5;i++)dot((i*7+round(t*6))%30,(i*17+round(t*10))%90,'#ff758f');
  // Summer: lotus leaf & pink lotus
  box(32,62,32,34,'#74c69d');oval(48,66,11,4,'#2d6a4f');oval(48,58,6,5,'#ff758f');oval(48,57,3,3,'#ffd166');
  // Autumn: red maple tree & falling leaves
  box(78,56,4,26,'#6f4518');oval(80,46,12,11,'#e85d04');oval(76,42,7,6,'#f48c06');
  for(let i=0;i<5;i++)box(65+(i*6+round(t*4))%28,(i*19+round(t*9))%86,2,1,'#dc2f02');
  // Winter: plum blossom & snow
  box(108,34,3,44,'#4a4e69');oval(106,36,3,3,'#e63946');oval(114,44,3,3,'#e63946');
  for(let i=0;i<8;i++)dot(97+(i*5)%29,(i*13+round(t*12))%92,'#ffffff');
  for(let s=1;s<4;s++)box(s*32,0,1,96,'#ffffffaa');
}

function zhongkao_jiayou(g,t){
  const {box,dot,oval,tile}=pen(g);
  ['#2b2d42','#4a3f6b','#8d4e6d','#d66853','#f4a261','#ffd166'].forEach((c,i)=>box(0,i*16,128,16,c));
  oval(64,74,26,20,'#fff3b0');oval(64,74,18,14,'#ffffff');
  // Rising paper lanterns
  for(let i=0;i<6;i++){
    const lx=14+i*20+round(sin(t+i)*2),ly=72-((round(t*9)+i*15)%68);
    tile(lx,ly,8,10,'#e63946');box(lx+2,ly+2,4,5,'#ffd166');dot(lx+4,ly+10,'#fff3b0');
  }
  // Golden trophy silhouette in center foreground
  box(0,76,128,20,'#1d2438');
  tile(55,54,18,14,'#ffb703');box(58,56,12,4,'#ffe58f');
  box(62,68,4,8,'#fb8500');box(56,75,16,4,'#ffb703');
  dot(64,46+round(sin(t*4)),'#fff');
}

function reader_group(g,t){
  const {box,dot,oval,tile}=pen(g);
  ['#dff1ff','#ebf6ff','#f5faff'].forEach((c,i)=>box(0,i*32,128,32,c));
  // 4 cute pixel avatars & bouncing speech bubbles
  const ppl=[[22,64,'#ff6b6b'],[50,68,'#4ecdc4'],[78,64,'#ffd166'],[106,68,'#8338ec']];
  for(const [x,y,c] of ppl){
    oval(x,y+12,10,8,c);oval(x,y,8,8,'#ffe5d9');
    box(x-7,y-8,14,4,'#2b2d42');dot(x-3,y,'#2b2d42');dot(x+3,y,'#2b2d42');
  }
  const b1=18+round(sin(t*2.2)*2),b2=26+round(cos(t*2.2)*2);
  tile(14,b1,42,20,'#3457d5');tile(15,b1+1,40,18,'#ffffff');
  box(21,b1+6,26,2,'#4cc9f0');box(21,b1+11,18,2,'#90a4c7');
  tile(68,b2,46,22,'#087b61');tile(69,b2+1,44,20,'#e2f6ef');
  box(75,b2+7,30,2,'#087b61');box(75,b2+12,20,2,'#52b788');
  for(let i=0;i<3;i++)dot(30+i*4,b1+15,round(t*4)%3===i?'#3457d5':'#cbd5e1');
}

function newyear_blessing_2023(g,t){
  const {box,dot,line,oval,tile}=pen(g);
  box(0,0,128,96,'#7a1120');
  for(let i=0;i<18;i++)dot(noise(i)*128,noise(i+40)*56,sin(t*4+i)>0?'#ffd166':'#ff9f1c');
  // Twin swaying red lanterns
  for(const lx of [24,104]){
    const dx=round(sin(t*1.8+lx)*2);
    line(lx,0,lx+dx,18,'#ffd166');
    oval(lx+dx,32,12,13,'#e63946');oval(lx+dx,32,7,12,'#ff6b6b');
    box(lx+dx-5,18,10,3,'#ffd166');box(lx+dx-5,44,10,3,'#ffd166');
    line(lx+dx,47,lx+dx,58,'#ffd166');
  }
  // Golden scroll in center
  tile(44,24,40,56,'#ffd166');tile(46,26,36,52,'#c1121f');
  box(40,22,48,4,'#ffb703');box(40,78,48,4,'#ffb703');
  for(let i=0;i<4;i++)tile(58,32+i*10,12,7,'#ffd166');
}

function ningbo_math_2023(g,t){
  const {box,dot,line}=pen(g);
  box(0,0,128,96,'#10252f');
  for(let x=0;x<128;x+=8)box(x,0,1,96,'#163340');
  for(let y=0;y<96;y+=8)box(0,y,128,1,'#163340');
  // Rotating wireframe cube / octahedron
  const pts=[],a=t*.9,b=t*.6;
  for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1]){
    const x1=sx*cos(a)-sz*sin(a),z1=sx*sin(a)+sz*cos(a);
    const y2=sy*cos(b)-z1*sin(b);
    pts.push([64+round(x1*22),48+round(y2*22)]);
  }
  const edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
  for(const [u,v] of edges)line(pts[u][0],pts[u][1],pts[v][0],pts[v][1],'#56cfe1');
  for(const [x,y] of pts)box(x-1,y-1,3,3,'#ffd166');
  // Ruler along bottom
  box(12,82,104,8,'#e9c46a');
  for(let x=16;x<112;x+=6)box(x,82,1,x%12===0?5:3,'#264653');
}

function newyear_art_1(g,t){
  const {box,dot,oval}=pen(g);
  ['#1d2d50','#2a406c','#3d5a80'].forEach((c,i)=>box(0,i*32,128,32,c));
  for(let i=0;i<22;i++)dot((i*17+round(t*4))%128,(i*23+round(t*11))%96,'#ffffffcc');
  box(0,74,128,22,'#edf2f4');
  // Cute pixel white rabbit (2023 Year of the Rabbit)
  const hop=round(Math.abs(sin(t*2.6))*3);
  oval(58,64-hop,14,12,'#ffffff');oval(58,48-hop,12,10,'#ffffff');
  oval(52,32-hop,4,10,'#ffffff');oval(52,32-hop,2,7,'#ffafcc');
  oval(64,32-hop,4,10,'#ffffff');oval(64,32-hop,2,7,'#ffafcc');
  dot(53,48-hop,'#2b2d42');dot(63,48-hop,'#2b2d42');
  box(50,51-hop,3,2,'#ff8fab');box(63,51-hop,3,2,'#ff8fab');
  // Red scarf + glowing lantern
  box(48,56-hop,20,4,'#e63946');
  oval(84,54-hop,7,8,'#e63946');oval(84,54-hop,4,5,'#ffd166');
}

function reader_surveys(g,t){
  const {box,tile}=pen(g);
  box(0,0,128,96,'#f1f5fb');
  // Clipboard on left
  tile(14,12,48,72,'#6c757d');tile(16,14,44,68,'#ffffff');
  tile(28,8,20,8,'#3457d5');
  for(let i=0;i<4;i++){
    const y=26+i*13,checked=((floor(t*1.5))%5)>i;
    tile(22,y,8,8,checked?'#087b61':'#cbd5e1');
    if(checked)box(24,y+3,4,2,'#ffffff');
    box(34,y+2,20,3,'#94a3b8');
  }
  // Rising bar chart on right
  const cols=['#3457d5','#4cc9f0','#087b61','#ffb703'];
  const hs=[26,44,34,54];
  for(let i=0;i<4;i++){
    const h=round(hs[i]*(.7+.3*sin(t*1.8+i)));
    tile(72+i*12,78-h,9,h,cols[i]);
  }
  box(68,78,52,2,'#475569');
}

function call_for_submissions(g,t){
  const {box,line,oval,tile}=pen(g);
  ['#a8dadc','#cfeef0','#f1faee'].forEach((c,i)=>box(0,i*32,128,32,c));
  box(0,74,128,22,'#80b918');
  // Red mailbox
  box(82,56,6,22,'#5c677d');
  tile(70,32,32,26,'#c1121f');tile(72,34,26,22,'#e63946');
  box(74,40,14,3,'#780000');box(98,36,4,10,'#ffd166');
  // Flying envelope moving toward mailbox
  const u=(t*.55)%1,ex=12+round(u*56),ey=34+round(sin(t*5)*5);
  tile(ex,ey,22,14,'#ffffff');
  line(ex+1,ey+1,ex+11,ey+8,'#3457d5');line(ex+20,ey+1,ex+11,ey+8,'#3457d5');
  oval(ex-6,ey+6,4,2,'#ffffffaa');oval(ex-11,ey+8,2,1,'#ffffff88');
}

function history_collection(g,t){
  const {box,dot}=pen(g);
  box(0,0,128,96,'#3d2b1f');
  for(const y of [28,58,88])box(6,y,116,5,'#6f4518');
  const cols=['#e63946','#457b9d','#2a9d8f','#e9c46a','#f4a261','#8338ec','#264653'];
  for(let row=0;row<3;row++){
    let x=10;
    for(let i=0;i<11;i++){
      const w=7+round(noise(row*13+i)*4),h=18+round(noise(row*19+i)*6);
      const y=28+row*30-h;
      box(x,y,w,h,cols[(row*5+i)%cols.length]);
      box(x+1,y+3,w-2,2,'#fff3b0aa');
      x+=w+1;if(x>112)break;
    }
  }
  for(let i=0;i<12;i++){
    const fx=12+(i*19+round(t*5))%104,fy=10+(i*13+round(sin(t+i)*4))%76;
    dot(fx,fy,'#fff3b0cc');
  }
}

function geography_notes(g,t){
  const {box,dot,oval}=pen(g);
  box(0,0,128,96,'#0d1b2a');
  for(let i=0;i<24;i++)dot(noise(i)*128,noise(i+70)*96,'#e0e1dd88');
  // Rotating pixel globe
  oval(64,48,28,28,'#1d6fa5');
  for(let j=-24;j<=24;j+=2){
    const span=round(Math.sqrt(Math.max(0,26*26-j*j)));
    for(let i=-span;i<=span;i+=2){
      const lon=i*.11+t*.9,lat=j*.11;
      if(sin(lon)*cos(lat)+cos(lon*1.7+lat)>.45)box(64+i,48+j,2,2,'#52b788');
      if(sin(lon*1.3-lat*2)>.82)box(64+i,48+j,3,1,'#ffffffcc');
    }
  }
  // Compass rose in corner
  box(16,74,11,1,'#ffd166');box(21,69,1,11,'#ffd166');dot(21,74,'#e63946');
}

function crystal_problem_tips(g,t){
  const {box,line,oval}=pen(g);
  box(0,0,128,96,'#141b2d');
  // 3D NaCl crystal lattice rotating
  const a=t*.7,pts=[];
  for(let ix=-1;ix<=1;ix++)for(let iy=-1;iy<=1;iy++)for(let iz=-1;iz<=1;iz++){
    const x=ix*cos(a)-iz*sin(a),z=ix*sin(a)+iz*cos(a);
    const px=64+round(x*22+z*6),py=48+round(iy*20-z*7);
    pts.push([px,py,z,(ix+iy+iz)&1]);
  }
  for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
    if(Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])<26)
      line(pts[i][0],pts[i][1],pts[j][0],pts[j][1],'#3a506b');
  }
  pts.sort((u,v)=>u[2]-v[2]);
  for(const [x,y,,k] of pts){
    oval(x,y,k?4:5,k?4:5,k?'#ff6b9d':'#4cc9f0');
    oval(x-1,y-1,1,1,'#ffffff');
  }
}

function hybridization_tips_1(g,t){
  const {box,dot,oval}=pen(g);
  box(0,0,128,96,'#1b1536');
  // Tetrahedral sp3 orbital lobes radiating from center
  const lobes=[[0,-24,'#72efdd'],[-22,14,'#4cc9f0'],[22,14,'#f72585'],[0,20,'#b5179e']];
  for(const [dx,dy,c] of lobes){
    const s=1+sin(t*2.2+dx)*.08;
    for(let k=1;k<=4;k++)oval(64+round(dx*k*.26*s),48+round(dy*k*.26*s),2+k*2,2+k*2,c);
  }
  oval(64,48,7,7,'#ffd166');oval(62,46,2,2,'#ffffff');
  for(let i=0;i<4;i++){
    const a=t*2.4+i*PI/2;
    oval(64+round(cos(a)*36),48+round(sin(a)*16),2,2,'#fff3b0');
    dot(64+round(cos(a)*16),48+round(sin(a)*34),'#90e0ef');
  }
}

function addition_multiplication_principle(g,t){
  const {box,line,oval,tile}=pen(g);
  box(0,0,128,96,'#f6f8fc');
  // Animated counting decision tree
  const root=[20,48],mid=[[54,26],[54,70]],leaf=[[92,16],[92,36],[92,58],[92,78]];
  for(const m of mid)line(root[0],root[1],m[0],m[1],'#94a3b8');
  line(mid[0][0],mid[0][1],leaf[0][0],leaf[0][1],'#94a3b8');
  line(mid[0][0],mid[0][1],leaf[1][0],leaf[1][1],'#94a3b8');
  line(mid[1][0],mid[1][1],leaf[2][0],leaf[2][1],'#94a3b8');
  line(mid[1][0],mid[1][1],leaf[3][0],leaf[3][1],'#94a3b8');
  const active=floor(t*1.5)%4;
  const am=mid[active<2?0:1],al=leaf[active];
  line(root[0],root[1],am[0],am[1],'#3457d5');line(am[0],am[1],al[0],al[1],'#3457d5');
  oval(root[0],root[1],6,6,'#3457d5');
  for(const m of mid)oval(m[0],m[1],5,5,m===am?'#ffb703':'#64748b');
  for(const l of leaf)oval(l[0],l[1],5,5,l===al?'#087b61':'#94a3b8');
  // Mini pixel die in corner
  tile(104,38,16,16,'#1e293b');tile(105,39,14,14,'#ffffff');
  for(const [dx,dy] of [[108,42],[115,42],[112,46],[108,50],[115,50]])box(dx,dy,2,2,'#e63946');
}

function planetary_to_schrodinger_1(g,t){
  const {box,dot,oval}=pen(g);
  box(0,0,64,96,'#14213d');box(64,0,64,96,'#10002b');box(63,0,2,96,'#ffffff33');
  // Left: Bohr planetary atom
  oval(32,48,5,5,'#fca311');
  for(const r of [14,23])for(let a=0;a<48;a++){const th=a*PI*2/48;dot(32+round(cos(th)*r),48+round(sin(th)*r),'#4cc9f066');}
  oval(32+round(cos(t*2.4)*14),48+round(sin(t*2.4)*14),2,2,'#72efdd');
  oval(32+round(cos(-t*1.6)*23),48+round(sin(-t*1.6)*23),2,2,'#ffd166');
  // Right: Schrodinger electron probability cloud
  for(let i=0;i<140;i++){
    const a=noise(i*3.1)*PI*2+t*.2,rad=(noise(i*7.3)+noise(i*11.7))*14;
    const x=96+round(cos(a)*rad),y=48+round(sin(a)*rad);
    dot(x,y,rad<11?'#e0aaff':rad<18?'#9d4edd':'#5a189a');
  }
  oval(96,48,3,3,'#ffffff');
}

function physics_olympiad_optics(g,t){
  const {box,line}=pen(g);
  box(0,0,128,96,'#111827');
  // Incoming white beam
  line(4,56,48,46,'#ffffff');line(4,57,48,47,'#e2e8f0');
  // Reflected ray bouncing down-left
  line(48,46,24,84,'#ffffff55');
  // Glass triangular prism
  for(let y=22;y<=72;y++){
    const half=round((y-22)*.52);
    box(64-half,y,half*2,1,'#38bdf844');
  }
  line(64,22,38,72,'#bae6fd');line(64,22,90,72,'#bae6fd');line(38,72,90,72,'#bae6fd');
  // Rainbow dispersion out the right side
  const cols=['#ff4d6d','#ff9e00','#ffd60a','#52b788','#4cc9f0','#7209b7'];
  const pulse=round(sin(t*3)*1.5);
  cols.forEach((c,i)=>{
    line(74,46+i,124,30+i*10+pulse,c);
    line(74,47+i,124,31+i*10+pulse,c);
  });
}

function high_school_confusion(g,t){
  const {box,dot,line,oval}=pen(g);
  ['#1d1e3d','#2f3061','#4d477a','#7c5e8a','#b5778c'].forEach((c,i)=>box(0,i*14,128,14,c));
  for(let i=0;i<20;i++)dot(noise(i)*128,noise(i+50)*52,sin(t*3+i)>0?'#fff3b0':'#ffffff88');
  // Shooting star
  const sx=(round(t*36))%150-10,sy=8+round(sx*.18);
  line(sx,sy,sx-12,sy-3,'#fff3b0');
  // Twilight hill + crossroads signpost
  oval(64,96,76,30,'#1b2238');
  box(74,46,3,30,'#8d6e63');
  box(62,50,26,5,'#ffd166');box(66,58,24,5,'#90e0ef');
  // Lone silhouette looking up
  oval(46,66,4,4,'#111827');box(43,70,6,12,'#111827');
}

function about_semifinals(g,t){
  const {box,line,oval,tile}=pen(g);
  box(0,0,128,96,'#182034');
  // Oscilloscope monitor on left
  tile(12,18,54,40,'#334155');tile(15,21,48,34,'#0f292f');
  for(let x=17;x<61;x++)box(x,38+round(sin(x*.25+t*4)*9),1,2,'#2ec4b6');
  // Glowing Olympiad gold medal on right
  line(86,10,96,34,'#e63946');line(106,10,96,34,'#e63946');
  oval(96,50,16,16,'#ffb703');oval(96,50,12,12,'#ffd166');
  const shine=round(sin(t*3)*4);
  box(93+shine,44,3,12,'#fff8d6');
  box(0,74,128,22,'#28344e');
}

function physics_olympiad_39_prelim(g,t){
  const {box,line,oval,tile}=pen(g);
  box(0,0,128,96,'#e8eef7');
  // Exam paper
  tile(18,10,56,76,'#cbd5e1');tile(20,12,52,72,'#ffffff');
  for(let i=0;i<5;i++){
    const y=22+i*11;
    box(26,y,32,2,'#64748b');box(26,y+4,22,2,'#94a3b8');
    if(i<3){line(60,y+2,63,y+5,'#e63946');line(63,y+5,68,y-1,'#e63946');}
  }
  // Stopwatch on right
  oval(98,52,18,18,'#334155');oval(98,52,15,15,'#ffffff');
  box(94,30,8,4,'#475569');
  const a=t*2;
  line(98,52,98+round(sin(a)*11),52-round(cos(a)*11),'#e63946');
  oval(98,52,2,2,'#1e293b');
}

function physics_olympiad_intro_1(g,t){
  const {box,oval,tile}=pen(g);
  box(0,0,128,96,'#222c42');
  box(0,76,128,20,'#6d4c3d');
  // Stacked thick physics books
  tile(18,62,48,14,'#2b5876');box(22,66,34,2,'#ffd166');
  tile(22,49,44,13,'#c1121f');box(26,53,30,2,'#ffffff');
  tile(26,37,40,12,'#2a9d8f');box(30,41,24,2,'#e9f5db');
  // Glowing lightbulb floating above
  const glow=sin(t*3)>0;
  oval(94,36,11,11,glow?'#ffe58f':'#ffd166');
  box(90,47,8,6,'#94a3b8');
  if(glow)for(let a=0;a<8;a++){const r=a*PI/4;box(94+round(cos(r)*16),36+round(sin(r)*16),2,2,'#fff3b0');}
  // Falling red apple
  const ay=54+round(Math.abs(sin(t*2.5))*14);
  oval(94,ay,5,5,'#e63946');box(94,ay-7,1,3,'#52b788');
}

function about_handwriting(g,t){
  const {box,line,tile}=pen(g);
  box(0,0,128,96,'#e8dcc8');
  // Rice paper with red 米字格 grid
  tile(20,10,64,76,'#fffdf7');
  box(26,16,52,52,'#fffdf7');
  line(26,16,78,16,'#e57373');line(26,68,78,68,'#e57373');
  line(26,16,26,68,'#e57373');line(78,16,78,68,'#e57373');
  line(52,16,52,68,'#f3b7b7');line(26,42,78,42,'#f3b7b7');
  // Ink brush strokes animating
  const step=(t*2)%4;
  if(step>.2)box(34,28,36,4,'#1b1b24');
  if(step>1)box(50,22,4,38,'#1b1b24');
  if(step>1.8)line(50,38,34,56,'#1b1b24');
  if(step>2.4)line(54,38,70,56,'#1b1b24');
  // Inkstone & red seal
  tile(92,52,24,26,'#2b2d42');tile(96,56,16,18,'#11131c');
  tile(96,24,14,14,'#c1121f');box(99,27,8,8,'#fffdf7');box(101,29,4,4,'#c1121f');
}

function double_reduction_thoughts(g,t){
  const {box,line,oval,tile}=pen(g);
  ['#cfe8ff','#e3f2ff','#f5faff'].forEach((c,i)=>box(0,i*32,128,32,c));
  // Golden balance scale
  const tilt=round(sin(t*1.6)*6);
  box(62,28,4,54,'#b08968');box(46,80,36,5,'#7f5539');
  line(26,38+tilt,102,38-tilt,'#d4a373');
  line(26,38+tilt,26,56+tilt,'#94a3b8');line(102,38-tilt,102,56-tilt,'#94a3b8');
  box(14,56+tilt,24,3,'#d4a373');box(90,56-tilt,24,3,'#d4a373');
  // Left pan: stack of books
  tile(17,48+tilt,18,8,'#3457d5');tile(18,41+tilt,16,7,'#e63946');
  // Right pan: soaring paper airplane
  const px=98+round(sin(t*2.4)*3),py=46-tilt-round(cos(t*2.4)*3);
  line(px-8,py+4,px+8,py-4,'#ffffff');line(px+8,py-4,px+2,py+6,'#ffffff');line(px-8,py+4,px+2,py+6,'#3457d5');
  oval(24,16,10,4,'#ffffffcc');oval(96,14,12,4,'#ffffffcc');
}

function classical_chinese_essay(g,t){
  const {box,dot,oval,tile}=pen(g);
  ['#eef2f0','#dde5e1','#c7d4cf'].forEach((c,i)=>box(0,i*32,128,32,c));
  // Ink-wash misty mountains
  for(let x=0;x<128;x++){
    const h=round(24+sin(x*.06)*12+cos(x*.13)*6);
    box(x,96-h,1,h,'#6b7f7e');
  }
  // Unrolling bamboo slip scroll
  const slips=6+round((sin(t*1.4)+1)*2.5);
  for(let i=0;i<slips;i++){
    const x=20+i*8;
    tile(x,18,6,56,'#d4a373');box(x+1,20,4,52,'#e9c46a');
    box(x,28,6,2,'#6f4518');box(x,60,6,2,'#6f4518');
    for(let j=0;j<4;j++)dot(x+2,34+j*6,'#2b2d42');
  }
  tile(102,22,12,12,'#c1121f');box(105,25,6,6,'#eef2f0');
}

function wechat_mp_qa(g,t){
  const {box,dot,oval,tile}=pen(g);
  box(0,0,128,96,'#edf7f1');
  // Warm desk lamp glow
  oval(26,74,20,6,'#cce3d5');
  box(24,42,4,32,'#2d6a4f');tile(14,24,24,18,'#40916c');
  for(let y=42;y<72;y++)box(14-(y-42)*.2,y,24+(y-42)*.4,1,'#fff3b033');
  // Floating Q & A cards
  const qy=18+round(sin(t*2)*3),ay=46+round(cos(t*2)*3);
  tile(48,qy,34,26,'#1b4332');tile(49,qy+1,32,24,'#ffffff');
  box(62,qy+6,6,2,'#07c160');box(67,qy+8,2,4,'#07c160');box(64,qy+12,4,2,'#07c160');box(64,qy+16,2,2,'#07c160');
  tile(78,ay,36,26,'#07c160');tile(79,ay+1,34,24,'#07c160');
  box(86,ay+7,20,2,'#ffffff');box(86,ay+12,14,2,'#d8f3dc');box(86,ay+17,18,2,'#d8f3dc');
  dot(44,qy+10,'#07c160');dot(118,ay+6,'#ffb703');
}

const scenes={reopening,fireworks,greeting,host,survey,christmas,zhixu,quicktype,pixel,
  shandong_jiafen,daily_physics_2,daily_math_chem,sine_diff_squares,solar_terms_poems,
  zhongkao_jiayou,reader_group,newyear_blessing_2023,ningbo_math_2023,newyear_art_1,
  reader_surveys,call_for_submissions,history_collection,geography_notes,crystal_problem_tips,
  hybridization_tips_1,addition_multiplication_principle,planetary_to_schrodinger_1,
  physics_olympiad_optics,high_school_confusion,about_semifinals,physics_olympiad_39_prelim,
  physics_olympiad_intro_1,about_handwriting,double_reduction_thoughts,classical_chinese_essay,
  wechat_mp_qa};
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

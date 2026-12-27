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

function starGlint(box,dot,x,y,r,c='#ffcb52',core='#fffef5'){
  box(x-r,y,r*2+1,1,c);box(x,y-r,1,r*2+1,c);
  if(r>=3)box(x-1,y-1,3,3,c);
  dot(x,y,core);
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

// A single quaver on the left, a six-dot cell on the right. The light
// travels over the spine and catches each raised dot in reading order.
function scorebraille(g,t){
  const {box,dot,line,oval,tile}=pen(g);
  const ink='#282443',paper='#fff6d7',gold='#ffbd52',mint='#54e5d1';
  const turn=t*PI/3, lift=round(sin(turn)*1.6), cycle=(t+5.35)%6;
  // A book floating above the last clouds of the evening.
  ['#26254d','#343369','#444387','#60549e','#8a6bb4','#b982ba','#e394b1','#ffb697'].forEach((c,i)=>box(0,12*i,128,12,c));
  for(let i=0;i<33;i++){
    const x=floor(noise(117+i)*128),y=floor(noise(71+i)*79);
    dot(x,y,i%3?'#c8c2ff':'#fff2bf');
  }
  for(const [x,y] of [[7,31],[24,9],[49,14],[74,6],[113,15],[121,47],[9,68]]){
    starGlint(box,dot,x,y,2+round(sin(turn*2+x)),'#f7bf85','#fffde6');
  }
  for(const [x,y,w] of [[-3,81,17],[16,89,11],[118,81,14],[95,95,18],[53,96,26]]){
    const dx=round(3*cos(turn+x));
    oval(x+dx,y,w,w-4,'#ffe5bf');oval(x+dx,y+3,w,w-4,'#ffcab4');
    oval(x+dx+5,y+7,w,w-4,'#e394b1');
  }
  oval(64,87,37,3,'#563c8266');
  // Indigo binding, gold-edged leaves and the curved fold of each page.
  const y=lift;
  tile(54,71+y,20,15,ink);tile(56,73+y,16,11,'#345389');
  for(const side of [-1,1]){
    for(let d=0;d<=54;d++){
      const x=side<0?63-d:64+d;
      const bend=round(9*((d-32)/34)**2), top=19+y+bend;
      box(x,top+2,1,60,ink);
      if(d>52)continue;
      box(x,top+2,1,58,'#236077');
      box(x,top+2,1,55,mint);
      if(d>50)continue;
      box(x,top+1,1,55,ink);box(x,top+1,1,53,'#cf8161');
      box(x,top+1,1,51,'#ffe5a2');dot(x,top+52,'#fff0b5');
      if(d>48)continue;
      box(x,top-1,1,51,ink);
      if(d===48)continue;
      box(x,top+1,1,47,d<3?'#dfaa81':d<6?'#f4cb98':d<10?'#ffe6b7':paper);
      box(x,top+1,1,1,'#fffef1');dot(x,top+48,'#efc28d');
      if(d<1)box(x,top+1,1,51,'#93505c');
    }
  }
  // Folded red silk bookmark.
  for(let i=0;i<8;i++){
    const x=94+i;
    box(x,67+y,1,20-Math.min(i,7-i),ink);
    if(i>0&&i<7)box(x,67+y,1,19-Math.min(i,7-i),i<3?'#ff956c':'#dd475a');
  }
  // Only the light moves over the notation, leaving its pitch unchanged.
  for(let j=0;j<5;j++)box(20,32+y+7*j,36,1,'#958293');
  box(40,26+y,3,27,ink);
  for(let j=0;j<13;j++){
    const x=42+round(7*sin(j*.16)),w=j<5?4:j<9?3:2;
    box(x,26+y+j,w,1,ink);
  }
  for(let i=-6;i<=6;i++){
    const h=round(4.1*Math.sqrt(1-i*i/43));
    box(36+i,53+y-round(i*.34)-h,1,h*2+1,ink);
  }
  line(32,52+y,35,51+y,'#73619f');dot(36,51+y,'#a191c6');
  // A soft bevel and a cast shadow keep the two columns legible at rest.
  for(let i=0;i<6;i++){
    const x=84+15*floor(i/3),cy=31+y+14*(i%3);
    const age=cycle-2.15-i*.42, lit=age>=0&&age<.75;
    oval(x+1,cy+2,5,5,'#d8a67c');oval(x,cy,5,5,ink);
    oval(x,cy,4,4,lit?'#cb593f':'#236077');
    oval(x,cy-1,4,3,lit?gold:mint);
    box(x-2,cy-3,3,1,'#fffbe8');dot(x-3,cy-2,'#fffbe8');
    if(lit)starGlint(box,dot,x+2,cy-2,1+round(2*sin(age*PI/.75)),'#ffef9d');
  }
  // A small comet rises along the stem, then hops across the gutter.
  if(cycle<2.2)for(let i=6;i>=0;i--){
    const p=(cycle-.055*i)/2.2;
    if(p<0)continue;
    const x=round(36+48*p*p),cy=round(53+y-22*p-30*sin(PI*p));
    if(i)box(x,cy,i>3?1:2,i>3?1:2,i>3?'#d76957':gold);
    else starGlint(box,dot,x,cy,3,'#f88945','#fff');
  }
  if(cycle>=4.6)starGlint(box,dot,22,63+y,2+round(sin(4*turn)),gold);
}

const scenes={scorebraille,reopening,fireworks,greeting,host,survey,christmas,zhixu,quicktype,pixel,now_scene,friends_scene};
/* @weiwo */
const still=matchMedia('(prefers-reduced-motion: reduce)');
const cards=new Map();
const lazy='IntersectionObserver' in window;
for(const canvas of document.querySelectorAll('[data-scene]')){
  const draw=scenes[canvas.dataset.scene], g=canvas.getContext('2d',{alpha:false});
  if(!g || !draw)continue;
  const card={canvas,g,draw,visible:!lazy,frame:-1,rate:canvas.width<64?8:12};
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
      if(card.frame<0)card.canvas.parentElement.classList.add('drawn');
      card.frame=step;
    }
    soon=Math.min(soon,(step+1)/card.rate-elapsed);
  }
  if(!still.matches&&Number.isFinite(soon))timer=setTimeout(update,Math.ceil(1000*soon));
}
if(lazy) {
  const io=new IntersectionObserver(entries=>{
    for(const e of entries)cards.get(e.target).visible=e.isIntersecting;
    update();
  },{rootMargin:'96px 0px'});
  for(const canvas of cards.keys())io.observe(canvas);
}
document.addEventListener('visibilitychange',update);
still.addEventListener('change',update);
update();
})();

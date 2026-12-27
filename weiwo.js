// An airborne mortarboard at sunrise over a Shandong mountain pass.
function shandong_jiafen(g,t){
  const {box,dot,oval,line,tile}=pen(g);
  const a=t*PI/4, ink='#372344',sun='#fff6b2';
  ['#ca5261','#ed6862','#ff8a61','#ffac66','#ffd077','#ffdf92','#ffe8ad','#ffca80'].forEach((c,i)=>box(0,i*10,128,10,c));
  oval(68,41,34,34,'#ffde7c66');oval(68,41,30,30,'#fff3a958');oval(68,41,26,26,sun);
  for(let k=0;k<7;k++){
    const x=(k*49+t*(k%2?23:46))%184-30,y=9+(k*17)%45;
    for(const [dx,dy,r] of [[0,0,8],[9,-2,9],[18,0,5]]){
      oval(x+dx,y+dy,r,round(r*.4),'#ffefb5');
      oval(x+dx-1,y+dy+2,r,round(r*.4),'#ffb668');
    }
    box(x-11,y+3,39,1,'#ffdf94');box(x+14,y+5,21,1,sun);
  }
  for(let j=0;j<3;j++)for(let x=0;x<128;x++){
    const h=58+10*j+7*sin(x*.092+j*1.8)+2*cos(x*.28+j)+noise(x+18*j)*2;
    box(x,h,1,98-h,['#ea865d','#a6535b','#693958'][j]);
    if(j===2&&x%2===0)box(x,h-2,1,3,'#693958');
  }
  // Red portal among the crags and a flight of stone steps.
  const gate=(x,y,w)=>{
    box(x-w+3,y,2*w-5,3,ink);box(x-w+4,y+1,2*w-7,1,'#fc8842');
    for(const s of [-1,1]){
      const p=x+(w-7)*s;
      box(p-2,y+3,5,14,ink);box(p-1,y+3,3,13,'#bf3534');box(p-1,y+4,1,11,'#ff9a42');
      box(p-3,y+14,7,3,ink);box(p-2,y+14,6,1,'#e4945a');
      box(p-4,y+3,9,2,'#a63435');box(p-3,y+3,6,1,'#ffd96a');
    }
    for(let u=-w;u<=w;u++){
      const v=y-5-round(3*(Math.abs(u)/w)**6);
      box(x+u,v,1,6,ink);box(x+u,v,1,1,'#ffc95c');
      if(u%3)box(x+u,v+1,1,2,'#704059');
      if(Math.abs(u)<w-6)box(x+u,y-8,1,3,'#56314d');
    }
    box(x-w+6,y-9,w*2-11,1,'#ffdf73');
    tile(x-5,y-2,11,6,'#f39136');box(x-4,y-1,9,4,ink);
    for(let i=-3;i<=3;i+=3)box(x+i,y,1,2,sun);
  };
  gate(64,61,25);
  for(let i=0;i<18;i++){
    const w=11+floor(i*.93);
    box(64-w,78+i,w*2+1,1,i%3===0?'#f9aa65':i%3===1?'#b4594b':'#733752');
    for(const s of [-1,1])box(62+s*w,78+i,4,1,i%5?'#4f2748':'#f68b47');
  }
  for(const s of [-1,1])for(let i=0;i<12;i++){
    let x=64+(38+i*2.5)*s,y=87-i*2+sin(i*2)*4;
    box(x-4,y,9,98-y,ink);oval(x,y,7,5,ink);
    oval(x-s,y-3,6,3,'#9a3743');oval(x-2*s,y-5,4,2,'#f15932');
    box(x-3,y-7,4,1,'#ffb33f');
  }
  const hx=58+round(5*sin(a)),hy=26-round(5*cos(2*a-.6)),tilt=.12*sin(2*a-.6);
  // The board pitches in the air. The tassel lags behind each arc.
  const point=(i,j)=>[hx+i,hy+j+tilt*i];
  for(let i=-17;i<=17;i++){
    let low=15+round(3*cos(i*.12));
    box(...point(i,2),1,low,ink);
    box(...point(i,3),1,low-3,i<-10?'#475b9a':i>9?'#28304d':'#303e73');
    box(...point(i,low),1,1,'#d47633');
    box(...point(i,low-1),1,1,'#ffcf56');
  }
  for(let i=-28;i<=28;i++){
    let h=round((28-Math.abs(i))*.39);
    box(...point(i,-h),1,h*2+4,ink);
    box(...point(i,-h+1),1,h*2+1,i<0?'#46578c':'#354571');
    dot(...point(i,-h),i<0?'#8b9ad1':'#7583ad');
    dot(...point(i,h+1),'#6376bc');
  }
  const [u,v]=point(-20,4),swing=round(sin(4*a+1)*3);
  line(hx,hy+1,u,v+1,ink);line(hx,hy,u,v,'#ffd05b');
  oval(hx,hy,3,2,ink);oval(hx,hy-1,2,1,'#ffdf69');
  line(u,v,u+swing,v+11,'#ffce34');line(u+1,v,u+swing+1,v+11,'#b74123');
  oval(u+swing,v+10,2,2,'#bc2928');dot(u+swing-1,v+9,sun);
  for(let j=0;j<8;j++)box(u+swing-1+j*swing*.24,v+12+j,3+(j>3),1,j%3?'#fc3c25':'#e52c26');
  const y=round(23-7*sin(2*a)),x=94+round(2*cos(2*a));
  tile(x-3,y-3,21,16,'#aa2934');tile(x-2,y-2,19,14,'#d73431');
  ['001000010001110','001000110010001','111110010010001','001000010010001','001000010010001','000000010010001','000001111001110'].forEach((row,j)=>{
    for(let i=0;i<row.length;i++)if(row[i]==='1')box(x+i,y+j*1.3,1,1.55,'#fffbca');
  });
  for(let i=0;i<19;i++){
    const x=(noise(i+43)*128+cos(2*a+i)*6+128)%128,y=(noise(13*i)*96+t*12)%96;
    if(x>37&&x<89&&y<78)continue;
    box(x,y,1+round(1+sin(4*a+i)),2,i%2?'#ffed78':'#ff5638');
  }
}

// The first physics problem asks about dark matter and rotation curves.
function daily_physics_2(g,t){
  const {box,dot,line,oval}=pen(g), a=t*PI/4;
  const ink='#0d112a',ice='#a0ffff',cream='#fffad7';
  ['#070e29','#0c1639','#101d4a','#1e2b5a','#333674','#5c4989','#946295','#ee959c'].forEach((c,i)=>box(0,i*10,128,10,c));
  for(let i=1;i<155;i++){
    const x=noise(13+i*5)*127,y=noise(i*7)*70;
    dot(x,y,cos(i+a*2)>.4?'#ffedc8':'#6083c7');
    if(i%16===1&&sin(a*2+i)>.2){box(x-1,y,3,1,'#accfff');box(x,y-1,1,3,ice);dot(x,y,'#ffffff')}
  }
  const cx=62,cy=35;
  // Three spiral arms projected on a tilted disk, with a dust lane and nucleus.
  for(let i=0;i<7;i++)oval(cx,cy,40-4*i,19-i*2,'#605df51a');
  for(let arm=0;arm<3;arm++){
    for(let i=1;i<=360;i++){
      const u=i/360,r=4+u*42+(noise(i)*7-3);
      const angle=arm*PI*2/3+a/3-4.8*Math.sqrt(u)+.6+noise(i+15)*.28;
      const dx=r*cos(angle),dy=r*.46*sin(angle);
      const x=cx+dx,y=cy+dy-.3*dx;
      if(i%3===1)box(x-1,y-1,4,4,'#416ae929');
      const c=['#5063b2','#738cfe','#6bdbff','#ead3fa','#fba8d0'][i%5];
      dot(x,y+(noise(i+7)-.5)*6,i%11?'#8266cc':cream);
      dot(x,y,i%9?c:ice);
      if(i%21===3)box(x,y,2,1,cream);
    }
  }
  for(let x=-16;x<=16;x++){
    const r=round(7*Math.sqrt(1-x*x/268));
    box(cx+x,cy-r-x*.3,1,r*2+1,'#fa8ae36e');
    box(cx+x,cy-r*.56-x*.3,1,round(r*1.1)+1,'#ffbdcde6');
  }
  oval(cx,cy,7,3,cream);box(cx-13,cy,27,1,'#fffedf');box(cx,cy-7,1,15,'#fffce1');
  // Layers of high mountains, lit dome and rotating slit on a ridge.
  for(let x=0;x<128;x++){
    const top=64+sin(x*.1)*6+cos(x*.23)*3+noise(x)*2;
    box(x,top,1,96-top,'#434785');box(x,top,1,1,'#9986cf');
    box(x,75+sin(.15*x)*5+noise(x)*4,1,30,'#232856');
    const y=82+4*sin(x*.052)-4*cos((x-83)*.09)+noise(x)*1.5;
    box(x,y,1,24,ink);box(x,y,1,2,'#494579');
  }
  for(let i=0;i<23;i++)dot(7+noise(i*2)*55,76+noise(i)*7,i%3?'#ffc885':'#ef8488');
  box(68,67,33,15,ink);box(70,70,29,10,'#41467b');box(71,71,16,9,'#6a72b5');
  for(let i=0;i<5;i++){box(72+i*5,73,3,4,ink);box(72+i*5,73,2,3,i===4?'#dd8255':'#ffd181')}
  for(let x=-16;x<=16;x++){
    const r=round(Math.sqrt(16.4**2-x*x)*.92);
    box(84+x,68-r,1,r+1,ink);
    const d=x-4*sin(a);
    box(84+x,69-r,1,Math.max(0,r-1),Math.abs(d+4)<3?ink:d<-8?'#adbaff':d<2?'#777dcc':d<9?'#484d92':'#343464');
    if(x<7)box(84+x,69-r,1,1,ice);
  }
  box(65,67,39,4,ink);box(66,67,36,1,'#a2a9ec');box(67,68,32,1,'#626eaf');
  box(59,61,1,23,ink);box(57,64,5,1,ink);dot(59,60,cos(a*4)>.52?'#ff6378':'#812c60');
  for(const [x,y,h] of [[2,93,29],[10,95,23],[18,91,15],[110,88,17],[120,92,28],[127,88,23]]){
    box(x,y-h,2,h+6,ink);
    for(let i=1;i<h;i++){const w=floor(i*.22+sin(i*1.3));box(x-w,y-h+i,2*w+1,1,ink)}
  }
  const v=(t+1.1)%4;
  if(v<1.4)for(let i=0;i<17;i++)dot(127-41*v+i,8+18*v-.44*i,i<2?'#fffad7':i<8?'#a2d4ff':'#5187cf');
}

// Titration in the afternoon, seen through the rim of the glass.
function daily_math_chem(g,t){
  const {dot,box,line,tile,oval}=pen(g);
  const a=PI*t/4,ink='#252448',plum='#513259',white='#fff9cf';
  box(0,0,128,96,ink);
  for(let i=0;i<8;i++)box(0,7*i,128,7,['#495e93','#4c7b9d','#5897a7','#6bb3b0','#a0d8b6','#c6deaf','#ffe0a5','#ffb679'][i]);
  for(let j=0;j<2;j++)for(let i=0;i<65;i++){
    const x=noise(i+13)*141-6,y=27+10*j+sin(x*.09+1)*6+noise(i+3)*14;
    oval(x,y,4,5,j?'#46777b':'#7eb688');
    box(x-4,y-3,5,1,j?'#9aca7b':'#d8ed8b');
  }
  for(const x of [2,19,72,121]){
    box(x,0,6,51,plum);box(x+2,0,2,51,'#aa6050');box(x+5,0,1,51,'#ffd37f');
  }
  box(0,46,128,17,plum);box(0,47,128,3,'#ffca7d');box(0,50,128,2,'#d57158');
  for(let j=0;j<48;j++)box(62-j*.88,j,14,1,'#fff1b739');
  // Sunlight on a clipboard and graph paper.
  box(0,61,128,36,'#98535b');box(0,62,128,12,'#c57956');box(0,75,128,10,'#df8e58');
  for(let j=0;j<28;j++){
    const x=61-j*.6;
    box(x,68+j,65+j,1,ink);box(x+1,68+j,62+j,1,'#fff2c6');
    if(j%5===1)box(x+3,68+j,58+j,1,'#9fc3bf');
  }
  for(let i=64;i<124;i+=6)line(i,69,i-12,96,'#b4c7b4');
  line(71,88,104,88,plum);line(76,78,73,92,plum);
  for(let i=0;i<27;i++)dot(75+i,90-round(10*(1-Math.exp(-i/7))),'#c23847');
  line(86,94,123,79,ink);line(88,94,124,79,'#bd5a3e');line(92,93,124,80,'#ffbf3e');
  // Stand and three solutions in graduated tubes.
  const dyes=['#fe734e','#ad5dc5','#e5a83d'];
  for(let i=0;i<3;i++){
    const x=84+i*12,y=38+i%2*5;
    oval(x,60,5,6,ink);box(x-5,25,11,36,ink);
    oval(x,60,4,5,dyes[i]);box(x-4,26,9,35,'#75c7da');box(x-3,27,7,28,'#447397');
    box(x-4,y,9,60-y,dyes[i]);box(x-4,y,9,1,'#ffef9c');
    for(let j=0;j<3;j++)dot(x+2*sin(j+i*3+a*2),57-((j*4+i+2*t)%16),white);
    box(x-3,28,1,32,'#ffffd692');box(x+3,30,1,25,'#ffffff55');
    tile(x-7,23,15,4,ink);box(x-6,24,13,2,'#a1f8ef');box(x-4,24,6,1,white);
  }
  tile(72,66,50,7,ink);box(74,67,46,3,'#e09659');box(75,67,41,1,'#ffdb99');
  for(const x of [73,115])box(x,50,4,19,plum);
  box(71,48,50,6,ink);box(72,49,48,3,'#e69653');box(74,49,44,1,white);
  // Glass shoulders, meniscus, caustic and highlights.
  oval(39,80,33,6,'#6f365c');oval(39,79,23,3,'#37e2cb');
  for(let y=21;y<=79;y++){
    let r=round(Math.min(25,Math.max(7,7+(y-35)*.58),25-Math.max(0,y-74)*.65));
    const x=39-r,w=2*r+1;
    box(x,y,w,1,ink);box(x+2,y,w-4,1,y<76?'#75c3c9':'#3697b0');
    if(y<77)box(x+4,y,w-8,1,y<51?'#3e7991':'#076a85');
    if(y>51&&y<76)box(x+3,y,w-6,1,y<56?'#78ffca':y<63?'#1fdbaf':y<71?'#10b6aa':'#098097');
    if(y<68&&y>27)box(x+3,y,2,1,white);
    if(y<72&&y>39)dot(x+w-4,y,'#f4ffff');
  }
  for(let x=25;x<=53;x++){
    const y=51+sin(a*4+.3*x)*1.3;
    box(x,y,1,5,'#83ffcc');box(x,y-1,1,2,white);
  }
  tile(28,17,23,8,ink);tile(30,18,19,5,'#80dee3');box(32,18,12,2,white);box(33,21,12,1,'#377692');
  for(let j=0;j<13;j++){
    const f=(t*.5+noise(j))%1,y=72-18*f,x=39+(noise(j+3)-.5)*(35-14*f)+sin(a*4+j);
    const r=j%3===0?2:1;
    oval(x,y,r,r,'#74ffd6');dot(x-1,y-1,white);
  }
  for(let i=0;i<3;i++){
    const v=(t*.5+i/3)%1;
    oval(39+sin(a*3+i*2)*v*10,18-v*18,2,2,'#b9ffe6');dot(38+sin(a*3+i*2)*v*10,17-v*18,'#ffffff');
  }
  for(let i=0;i<5;i++)box(47+i*2,45+i*5,i%2?3:5,1,'#ffe9aa');
  box(22,68,2,4,white);box(24,73,5,1,white);
}

// Two squared sines on a classroom chalkboard. A piece of chalk follows the
// moving gap. Shading changes sign where the two graphs cross.
function sine_diff_squares(g,t){
  const {box,dot,line,oval,tile}=pen(g),a=t*PI/4;
  const ink='#242037',gold='#ffd26e',white='#fff7de',mint='#9af8e2';
  box(0,0,128,96,'#17424a');
  for(let j=0;j<16;j++)box(0,5*j,128,5,j<4?'#2e6965':j<9?'#245d58':'#1b4e50');
  for(let i=0;i<230;i++)box(noise(i+3)*128,noise(i+9)*80,1+noise(i+17)*8,1,i%2?'#96e7c510':'#11394718');
  for(let y=0;y<79;y++){
    box(33-y*.65,y,23,1,'#ffef9f12');box(62-y*.65,y,5,1,'#ffef9f18');
  }
  for(const x of [2,122]){box(x,0,5,81,ink);box(x+1,0,3,79,'#965a44');box(x+1,0,1,78,gold)}
  box(0,0,128,6,ink);box(0,2,128,2,'#ce8250');box(0,6,128,2,'#0e243855');
  const word=(x,pattern,c)=>pattern.forEach((row,y)=>{
    for(let i=0;i<row.length;i++)if(row[i]==='1')box(x+i*2,13+y*2,2,2,c);
  });
  // sin² x − sin² y
  const sin2=['00000100000001110','00000000000000010','01110101110001110','10000101001001000','01100101001001110','00010101001000000','11100101001000000'];
  word(11,sin2,mint);word(68,sin2,gold);
  line(46,18,52,26,mint);line(46,26,52,18,mint);line(47,26,53,18,mint);line(47,18,53,26,mint);
  box(57,21,9,2,white);
  for(let i=0;i<=1;i++){line(103+i,18,107+i,24,gold);line(111+i,18,105+i,29,gold)}
  box(17,34,1,38,'#e9eee4');box(14,68,101,1,'#e9eee4');
  for(let i=0;i<8;i++){box(21+i*12,67,1,4,white);box(21+i*12,36,1,31,'#95d5bb22')}
  for(let y=38;y<67;y+=10)box(15,y,98,1,'#8edac233');
  line(15,37,17,33,white);line(17,33,19,37,white);line(112,66,115,68,white);line(112,70,115,68,white);
  const f=(x,d)=>67-round(29*sin((x-18)*PI/49+d)**2);
  const v=.9+.51*sin(a);
  for(let x=18;x<=111;x++){
    const p=f(x,0),q=f(x,v);
    if(x%2===0)box(x,Math.min(p,q),1,Math.abs(p-q),p<q?'#5aeeb455':'#ffbd534f');
    box(x,p,1,2,mint);box(x,q,1,2,gold);
  }
  const x=65+round(41*sin(a-.7)),p=f(x,0),q=f(x,v);
  line(x,p,x,q,'#fff9ec');oval(x,q,2,2,white);oval(x,p,2,2,white);
  for(let i=0;i<6;i++)line(x+i,p+2,x+10+i,p+14,i===5?'#5c5376':i>3?'#a0aed0':white);
  box(0,79,128,17,ink);box(0,80,128,5,'#b8754f');box(0,80,128,1,'#ffd37e');box(0,86,128,10,'#864452');
  tile(75,72,26,10,ink);box(76,76,24,4,'#4c4250');box(76,73,24,4,'#f5903f');box(77,73,22,1,gold);
  for(let i=0;i<3;i++){box(22+i*14,77,11,4,ink);box(22+i*14,77,11,3,[gold,mint,white][i])}
  for(let i=0;i<16;i++)dot(11+noise(i)*103,74-((i*11+8*t)%64),'#ffeebc75');
}

// One turn of the year: blossom, summer rain, red maple, then snow.
function solar_terms_poems(g,t){
  const {box,oval,dot,line}=pen(g);
  const season=floor((t+1.5)/4)%4,a=t*PI/4;
  const [sky,mist,far,mid,lake,shade,leaf,top,petal]=[
    ['#89b4c6','#ffedce','#a9bec2','#698e9b','#7db8b9','#923955','#e97286','#ffb6b4','#ffdee1'],
    ['#478ebb','#ecffce','#91c9b9','#4e8c92','#319898','#164845','#29835a','#79be56','#daea8b'],
    ['#a17a98','#ffe19c','#cb9b7e','#91607a','#637a8f','#752a38','#d34229','#ff9229','#ffd15c'],
    ['#7a8db8','#fff3ed','#adbbd9','#8094bc','#697fa6','#30345c','#7482a2','#bfd8ed','#fffdf2']
  ][season];
  const ink='#2f2841',cream='#fff8cf';
  box(0,0,128,96,sky);
  for(let j=0;j<7;j++){box(0,6*j,128,58-j*6,mist+'33')}
  oval(84,31,16,16,'#fff3bc55');oval(84,31,12,12,season===2?'#ff7944':cream);
  for(let i=0;i<7;i++)box((i*23+6*sin(a+i))%151-9,13+i*5,10+noise(i)*44,1,mist);
  for(let x=0;x<128;x++){
    const y=35+cos(x*.089)*9+3*sin(x*.21)+noise(x)*2;
    box(x,y,1,30,far);box(x,47+cos(x*.082)*9+sin(x*.29)*2+noise(x)*2,1,27,mid);
  }
  box(0,61,128,35,lake);box(0,61,128,1,mist);
  for(let j=0;j<32;j++){
    box(75+sin(j*3+a*2)*6,62+j,8+noise(j)*10,1,j%4?'#fff6c969':mist);
    for(let i=0;i<3;i++)box(noise(i*64+j)*122+sin(a*2+j)*3,62+j,3+noise(j+3)*12,1,j%3?mid:far);
  }
  // Moon bridge, tiled roof and warm windows.
  for(let x=40;x<122;x++){
    const v=(x-81)/41,top=55+round(11*v*v),arch=69-round(10*Math.sqrt(Math.max(0,1-v*v*2)));
    box(x,top,1,arch-top,ink);box(x,top,1,2,'#f79858');
    dot(x,top-4,'#bb4437');if(x%5===1)box(x,top-5,1,6,'#9f3035');
  }
  for(let i=0;i<4;i++){
    const w=13-i*2,y=49-i*8;
    box(106-w*.5,y-5,w,7,ink);
    for(let j=0;j<w-2;j+=3)box(106-floor(w*.5)+1+j,y-4,2,4,'#fcab49');
    for(let x=-w;x<=w;x++){
      const r=round(3*Math.abs(x/w)**6);
      box(106+x,y-7-r,1,3,ink);dot(106+x,y-7-r,season===3?cream:'#7a4955');
    }
  }
  box(106,11,1,10,ink);dot(106,11,cream);
  for(let x=0;x<128;x++)if(x<47||x>101){
    const h=x<47?47-x:x-101;
    const y=69-round(.35*h+noise(x)*4);
    box(x,y,1,3+.42*h,ink);box(x,y,1,2,leaf);dot(x,y,top);
  }
  // A gnarled tree frames the valley. Twigs and highlights stay fixed between seasons.
  for(const [x,y,u,v,r] of [[18,67,27,41,9],[27,41,20,18,7],[24,46,51,24,4],[21,29,39,6,4],[25,41,2,23,4],[36,34,61,30,2],[29,40,28,20,2]]){
    for(let j=0;j<r;j++)line(x+j,y,u+j,v,j===r-1?'#99614e':ink);
  }
  for(let i=0;i<48;i++){
    const x=noise(i+5)*68-6,y=noise(i+27)*21+Math.abs(x-35)*.38;
    const r=round(noise(i)*5)+3;
    oval(x,y,r+2,r,shade);oval(x+1,y-2,r+2,r-1,leaf);oval(x+1,y-4,r,r-2,top);
    box(x-2,y-5,r,1,petal);box(x-6,y+1,2,2,top);dot(x+4,y+2,petal);
  }
  for(let i=0;i<36;i++){
    const x=4+noise(i+77)*119+6*sin(i+a),y=(noise(i)*97+t*(season===1?48:12))%96;
    if(season===1)line(x,y,x+1,y-4,'#ebffff72');
    else if(x<75||season===3)box(x,y,season===3?1:2,1+(i%4===1?1:0),petal);
  }
  for(let j=0;j<8;j++)box(0,88+j,25-j*2,1,ink);
  for(let i=0;i<26;i++)line(noise(i)*41,97,noise(i)*43+sin(a+i)*2,80+noise(i+7)*15,i%2?ink:shade);
}

// Four seasons in the reading club. All motion returns to the same pixel.
function clubPen(g,t){
  const p=pen(g),{dot,box,line,oval}=p,a=t*PI/4;
  function sky(palette,h=96){
    palette.forEach((c,i)=>box(0,floor(i*h/palette.length),128,Math.ceil(h/palette.length)+1,c));
  }
  function stamp(x,y,rows,c,s=1){
    rows.forEach((r,j)=>{for(let k=0;k<r.length;k++)if(r[k]!==' ')box(x+k*s,y+j*s,s,s,c)});
  }
  function breeze(x,y,c){
    oval(x-7,y,9,3,c);oval(x,y-3,7,6,c);oval(x+7,y,6,3,c);
    box(x-20,y+2,37,2,c);box(x+5,y+5,18,1,c);
  }
  function wind(colors,n=23){
    for(let i=0;i<n;i++){
      const x=(noise(i*41)*128+16*t)%128,y=noise(i*23+2)*95+4*sin(a*2+i);
      box(x,y,1+round(2*Math.abs(sin(a*4+i))),1,colors[i%colors.length]);dot(x+1,y+1,colors[i%colors.length]);
    }
  }
  return {...p,a,sky,stamp,breeze,wind};
}
// Final sprint on the school track, with a pennant waving in the wind.
function zhongkao_jiayou(g,t){
  const {box,dot,oval,line,sky,breeze,stamp,wind,a}=clubPen(g,t);
  const milk='#fffce2',ink='#22365a';
  sky(['#3489de','#4da9ef','#68c4f1','#8edaf7','#aceef5','#f2ffdc'],60);
  for(let i=0;i<6;i++)breeze(i*27-9+6*sin(a),[9,30,38,12,27,20][i],i%2?milk:'#c7f0ff');
  box(0,41,128,23,'#eee0b7');box(0,39,128,3,'#668cad');
  for(let i=0;i<26;i++)for(let k=0;k<2;k++){
    box(5*i+1,44+k*7,4,5,'#5884ab');box(5*i+1,44+k*7,3,1,ink);
  }
  box(0,57,128,40,'#65ae73');box(0,64,128,32,'#bfd765');
  for(let i=0;i<23;i++){
    const x=i*6,h=9+noise(i)*10;
    oval(x,56,7,6,'#297b72');oval(x,57-h/2,5,round(h/2),'#449a5d');oval(x-2,55-h/2,3,round(h/2)-2,'#89c954');
  }
  for(let y=0;y<35;y++){
    const w=18+1.97*y;
    box(64-w,y+61,2*w,1,y<10?'#df6253':'#f07a51');
    for(let i=-3;i<=3;i++)box(64+i*w/3,y+61,1+floor(y/19),1,milk);
  }
  box(0,87,128,2,milk);
  for(const x of [22,105]){
    box(x,13,3,65,ink);box(x,13,1,64,milk);oval(x+1,12,2,2,'#ffe65c');
    box(x-2,76,7,3,ink);
  }
  for(let i=0;i<81;i++){
    let y=15+round(3*sin(i/81*PI)+1.2*sin(a*3+i/13));
    box(25+i,y,1,21,'#b4294f');box(25+i,y,1,18,'#f64346');dot(25+i,y+1,'#ff9071');
  }
  stamp(46,20,['  #      ',' ### ####','  # # # #','##### # #','  # # # #','  # # # #',' #  # ###','#  ## # #'],milk,2);
  stamp(67,20,['#    #   ',' #   #   ','   ######','#  # #  #',' # ######','   # #  #',' # # #  #','#  ######'],milk,2);
  function runner(x,y,u,shirt){
    const k=round(4*sin(u)),j=y-round(Math.abs(k)/2);
    oval(x,y,8,2,'#9b454c');
    for(const s of [-1,1]){
      const foot=x+s*k,heel=j-1+Math.min(0,s*k);
      line(x+s,j-6,foot,heel,ink);line(x+s+1,j-6,foot+1,heel,ink);
      box(foot-1,heel,4,2,milk);
      line(x,j-11,x-s*k,j-8,'#6e3943');box(x-s*k-1,j-10,2,3,'#ffbd87');
    }
    box(x-3,j-13,7,8,ink);box(x-2,j-12,5,5,shirt);box(x-1,j-11,3,3,milk);
    oval(x+1,j-16,4,4,ink);box(x,j-17,5,4,'#ffb179');dot(x+3,j-16,ink);
    box(x-3,j-19,8,2,shirt);line(x-3,j-19,x-8,j-18+sin(u)*2,shirt);
  }
  runner(47+3*sin(a),76,8*a+1,'#50c7ec');runner(74+2*cos(a),84,8*a-1,'#f74b37');
  wind(['#ffed5e','#ffecca','#ff7753']);
}
// Two regulars trade ideas over an open book.
function reader_group(g,t){
  const {box,dot,oval,line,tile,sky,a}=clubPen(g,t),ink='#362644',paper='#fff7d5';
  sky(['#358c9d','#46aba9','#71c7af','#b8e7b8','#f6d995']);
  for(let i=0;i<12;i++){
    const x=i*11,h=23+noise(i)*32;
    box(x,73-h,11,h,'#559891');box(x,72-h,11,2,'#cdb574');
    for(let y=75-h;y<68;y+=7)box(x+3,y,4,4,'#ffda7a');
  }
  for(let x of [4,61,118]){box(x,0,6,73,ink);box(x+4,0,2,73,'#ac6054')}
  box(0,34,128,3,ink);box(0,66,128,30,'#c96d46');box(0,69,128,18,'#e9955b');
  for(let i=0;i<22;i++)box(noise(i)*122,70+noise(i+53)*22,6,1,'#a95346');
  function cat(x,u,c,shade){
    const y=53+round(sin(u)*1.5);
    oval(x,63,17,12,ink);oval(x,63,15,11,shade);
    for(let s of [-1,1])for(let j=0;j<14;j++){
      box(x+s*12-floor(j/2),y-23+j,1+j,1,ink);
      if(j>2)box(x+s*12-floor(j/2)+1,y-23+j,j-1,1,j>6?'#ea8e83':c);
    }
    oval(x,y,21,15,ink);oval(x,y,19,13,shade);oval(x-1,y-2,18,11,c);
    for(let s of [-1,1]){
      const xx=x+s*8;
      if(sin(2*u)>.89)box(xx-2,y,5,1,ink);
      else {oval(xx,y-1,2,3,ink);dot(xx-1,y-3,paper)}
      oval(x+s*12,y+4,3,1,'#f49a81');
      oval(x+s*10,70,6,4,ink);oval(x+s*10,69,5,3,c);
      line(x,y+3,x+s*2,y+5,ink);line(x+s*2,y+5,x+s*4,y+4,ink);
    }
    box(x-1,y+2,3,2,ink);
  }
  cat(34,a*2,'#ffc365','#ec7943');cat(94,2*a+2,paper,'#d6ab9d');
  for(let s of [-1,1]){
    const x=s<0?41:87,y=(s<0?12:18)+round(2*sin(a*2+s));
    tile(x-18,y-8,37,20,ink);tile(x-16,y-6,33,16,paper);
    for(let i=0;i<6;i++)box(x+s*5+i,y+10+i,7-i,1,i===5?ink:paper);
    for(let i=0;i<3;i++)oval(x-8+i*8,y+2-round(3*Math.max(0,sin(4*a-i+s))),2,2,s<0?'#e35353':'#268b93');
    for(let j=0;j<32;j++){
      const y=74+floor(j/9);
      box(64+s*j,y,1,15,ink);box(64+s*j,y-1,1,13,paper);
      if(j>4&&j<28&&j%8)for(let k=0;k<3;k++)dot(64+s*j,y+2+3*k,'#a87365');
    }
  }
  box(64,73,1,15,'#bf8372');box(75,85,4,8,'#dd4147');
}
// A golden carp leaps over the Dragon Gate.
function newyear_blessing_2023(g,t){
  const {box,dot,oval,line,sky,a,wind}=clubPen(g,t),gold='#ffcc59',ink='#431e3c',sun='#fff2a3';
  sky(['#9f2546','#d53b40','#ed5e43','#ff8a49','#ffb853','#fed986'],72);
  oval(64,39,36,36,'#ffb939');oval(64,39,31,31,sun);
  for(let x=0;x<128;x++){
    const y=45+round(5*sin(x/8)+9*sin(x/13));
    box(x,y,1,30,'#e56937');box(x,57+8*sin(x/11),1,23,'#a83943');
  }
  for(const s of [-1,1]){
    const x=64+s*37;
    box(x-5,25,11,53,ink);box(x-4,22,7,52,'#cb2533');box(x-4,23,2,52,'#ff7245');
    for(let y of [33,66,70])box(x-6,y,13,3,gold);
    box(x-9,73,19,6,ink);box(x-8,73,17,2,gold);
    for(let k=0;k<56;k++){
      const y=8+round(8*sin(k*PI/70)-11*(k/56)**9);
      box(64+s*k,y,1,7,ink);box(64+s*k,y+1,1,2,gold);dot(64+s*k,y+5,'#db4648');
    }
    line(64+s*48,20,64+s*48,29,ink);
    const l=64+s*48+round(2*sin(a*2));
    oval(l,35,7,8,ink);oval(l,35,6,7,'#f5392d');oval(l,35,3,6,'#ff842f');box(l-3,42,7,2,gold);box(l-1,44,3,6,'#ae2836');
  }
  box(22,22,85,6,ink);box(24,23,81,3,'#fa5533');box(49,13,31,13,gold);box(51,15,27,9,ink);
  for(let i=0;i<3;i++)oval(56+8*i,19,2,2,gold);
  box(0,77,128,19,'#174862');
  for(let i=0;i<42;i++){
    const x=noise(i)*128+4*sin(a*3+i),y=77+noise(i+78)*18;
    box(x,y,4+noise(i+3)*8,2,i%3?'#2e99a3':'#6ad7b3');
  }
  const x=66+round(11*sin(a*2)),y=63-round(17*cos(a*2));
  for(let i=0;i<35;i++){
    const r=round(i<25?10*Math.sqrt(Math.max(0,1-((i-10)/(i<10?10:15))**2)):2+.82*(i-25)),px=x+11-i,py=y-6+i*.49+2*sin(4*a+i/7);
    box(px,py-r,1,2*r+1,ink);box(px,py-r+1,1,2*r-1,'#e73127');box(px,py-r+1,1,3,'#ff9950');
    if(i<22)box(px,py+r-4,1,4,sun);if(i>10&&i<24&&i%4<2)box(px,py-2+(i%2)*2,1,3,gold);
  }
  const ey=y-4+2*sin(4*a+1);
  oval(x+5,ey,3,3,sun);oval(x+6,ey,2,2,ink);dot(x+5,ey-1,sun);
  for(let j=0;j<9;j++)box(x-3-j,y+2+j*.6+2*sin(a*4+2),1,4-j*.4,'#ff9929');
  for(let i=0;i<22;i++){
    const u=(t*.5+noise(i))%1;
    oval(63+(i%2?1:-1)*(8+u*30),80-65*u*(1-u)*noise(i+2),2,2,i%2?'#a2ecdd':'#fffadc');
  }
  wind([sun,gold],10);
}

// An after-school chalkboard. A tracked point carries its tangent with it.
function ningbo_math_2023(g,t){
  const {box,dot,line,tile,oval,stamp,a}=clubPen(g,t);
  const chalk='#fff9d7',wood='#733f3e',ink='#20303d',yellow='#ffd365';
  box(0,0,128,96,'#fac785');
  for(let x=0;x<128;x+=17)box(x,0,1,96,'#d2966a');
  tile(3,5,122,80,wood);tile(5,7,118,75,'#c3794d');box(8,10,112,68,ink);box(10,12,110,66,'#16545a');
  for(let i=0;i<68;i++)box(9+noise(i)*91,12+noise(i+22)*64,5+noise(i+6)*12,1,'#82ddc016');
  for(let i=0;i<8;i++){box(19+13*i,14,1,62,'#276963');box(11,15+i*8,108,1,'#276963')}
  for(let i=0;i<65;i++)box(32-i*.62,12+i,23,1,'#ffffb91c');
  line(15,64,114,64,chalk);line(110,61,114,64,chalk);line(110,67,114,64,chalk);
  line(65,15,65,73,chalk);line(62,19,65,15,chalk);line(68,19,65,15,chalk);
  for(let x=25;x<109;x+=10)box(x,63,1,4,chalk);
  stamp(13,16,['          ###','            #','          ###','# #   # # #  ','# # ## #  ###',' ##   # #   ','  # ##      ','##          '],chalk,2);
  const f=x=>64-(x-65)**2/28;
  const x=65+round(26*sin(a*2+1)),y=f(x);
  for(let i=38;i<=99;i++){
    box(i,f(i),2,2,yellow);
    if(i%3===1&&i<x)dot(i,y,'#95f7e4');
  }
  for(let i=-18;i<=18;i++){
    const py=y-(x-65)*i/14;
    if(py>13&&py<73)box(x+i,py,2,2,'#ff9684');
  }
  for(let i=y;i<64;i+=3)dot(x,i,chalk);
  oval(x,y,6,6,'#ffab6440');oval(x,y,4,4,ink);oval(x,y,3,3,chalk);oval(x,y,2,2,'#ff845b');
  box(0,78,128,3,wood);box(2,78,124,1,'#ffc268');
  for(let j=0;j<2;j++)box(22+j*11,75,9,3,j?chalk:yellow);
  tile(85,70,21,8,ink);box(86,71,19,4,'#ef774e');box(88,71,16,1,'#ffbf68');
  for(let x of [9,95]){tile(x,91,27,9,wood);tile(x+2,89,23,7,'#b46242');box(x+3,90,21,1,yellow)}
}
// The Year of the Rabbit, viewed from the river embankment.
function newyear_art_1(g,t){
  const {box,dot,oval,line,sky,a}=clubPen(g,t);
  const night='#18142f',snow='#fff4da',ice='#c5bfdc';
  sky(['#14163b','#232052','#352667','#513079','#7e407c','#b35479','#423364','#2f2e5f']);
  for(let i=0;i<46;i++)dot(noise(i)*127,noise(i+40)*54,sin(i+3*a)>.55?snow:'#9a7db9');
  for(const [x,y,r,c,delay] of [[81,29,24,'#ffad5c',.33],[27,20,16,'#ff7592',.56],[112,40,15,'#8ee8f8',.16]]){
    const u=(t/2+delay)%1;
    if(u<.16){box(x,y+(1-u/.16)*(61-y),2,6,snow);continue}
    for(let i=0;i<28;i++){
      const b=i*2*PI/28,radius=r*(i%2?.72:1);
      for(let j=0;j<6;j++){
        const v=u-.16-.028*j,d=radius*(1-Math.exp(-6*v));
        if(v<0||u>.73+.26*noise(i))continue;
        box(x+d*cos(b),y+d*sin(b)+v*v*16,j?1:2,j?1:2,j?c:snow);
      }
    }
  }
  for(let i=0;i<17;i++){
    const x=i*8,h=round(noise(i)*14)+5;
    box(x,68-h,9,h,night);
    for(let j=0;j<4;j++)box(x+j*2,69-h+round(noise(i+j)*2),1,2,j%2?'#ffbf75':'#926eb7');
  }
  for(let i=0;i<50;i++)box(noise(i)*127+4*sin(a*4+i),69+noise(i+1)*22,i%9+2,1,i%3?'#9766ae':'#ffc989');
  box(0,81,128,4,night);box(0,80,128,1,'#f7af98');
  for(let x=6;x<128;x+=22)box(x,82,4,14,night);
  for(const x of [29,44]){
    oval(x,41,6,18,night);oval(x,41,5,17,ice);oval(x+1,40,4,15,snow);oval(x+2,40,2,12,'#ffaaaa');
  }
  oval(37,93,20,24,night);oval(37,93,18,22,ice);oval(41,94,14,21,snow);
  oval(37,62,22,18,night);oval(37,62,21,17,ice);oval(40,60,18,15,snow);
  oval(53,61,2,3,night);dot(54,59,snow);oval(50,66,4,2,'#ff9b96');
  for(let j=0;j<36;j++){
    const y=75+round(3*sin(j/7+a*3));
    box(21-j,y,1,9,'#a42246');box(21-j,y,1,6,'#ff4847');
  }
  oval(36,77,20,6,night);oval(36,76,19,5,'#bc2849');oval(37,75,17,3,'#ff4e45');
  for(let x of [42,46])box(x,73,2,7,'#ffce6f');
}
// A slip drops through the slot, then the next response is checked off.
function reader_surveys(g,t){
  const {box,dot,oval,tile,line,sky,a}=clubPen(g,t),ink='#382f54',paper='#fffae5';
  sky(['#a494de','#c6ace7','#eebee5','#ffd1d5','#ffeabf']);
  for(let i=0;i<11;i++)for(let j=0;j<8;j++)oval(i*13+j%2*6,4+j*12,2,2,'#fff9f643');
  oval(64,88,53,6,'#ac709b');
  const u=(t+1.9)%4,drop=Math.min(1,Math.max(0,(u-2.35)*2));
  tile(20,46,88,43,ink);tile(22,48,84,39,'#52d4bd');box(25,49,78,10,'#a3ffe2');
  tile(30,51,68,8,ink);
  const v=round(8+52*(u<.5?(1-u*2)**2:drop*drop));
  if(v<56){
    tile(38,v,52,59-v,ink);tile(40,v+2,48,56-v,paper);box(45,v+7,31,3,'#63548a');
  }
  for(let i=0;i<3;i++){
    const y=v+14+i*11;
    if(y>56)break;
    box(46,y,8,8,'#9686b9');box(47,y+1,6,6,paper);box(58,y,22,2,'#a99dcc');box(58,y+4,17,2,'#cbb6d7');
    if(u>.55+i*.58)for(let z=0;z<2;z++){line(46,y+3+z,49,y+6+z,'#078377');line(49,y+6+z,55,y-1+z,'#078377')}
  }

  box(22,56,84,31,'#33a3ae');box(22,56,84,3,'#99f3d0');box(25,61,76,23,'#49c5bb');
  tile(43,62,42,20,ink);tile(45,64,38,16,paper);
  for(let i=0;i<4;i++){
    const h=4+round((i+1)*2.5*(.74+.26*sin(a*4+i)));
    box(50+i*8,78-h,5,h,['#e85073','#ff994c','#786bc3','#248ca5'][i]);
  }
  const k=Math.max(0,Math.min(2,(u-.35)/.58)),x=52+round(15*Math.max(0,u-1.96)),y=23+v+round(k*11);
  if(y<65)for(let j=0;j<32;j++){
    const r=Math.min(5,round(j*.6),32-j);
    box(x+j,y-j-r,1,2*r+1,ink);
    if(r>1)box(x+j,y-j-r+1,1,2*r-1,j<8?'#ffdead':j<23?'#ffa437':j<26?'#9ed1dd':'#f55775');
    if(j>=9&&j<23)dot(x+j,y-j-2,paper);
  }
}
// Airmail at the last pick-up before sunset.
function call_for_submissions(g,t){
  const {box,dot,oval,line,tile,breeze,sky,a,wind}=clubPen(g,t);
  const ink='#39243f',paper='#fff4d8';
  sky(['#6c83ca','#99a4e6','#fbb6bd','#ffc294','#ffe39e','#ffd58b'],68);
  oval(86,38,19,19,'#ffefb1');
  for(let i=0;i<5;i++)breeze(i*36-3+8*sin(a),11+(i%3)*12,paper);
  for(let x=0;x<128;x++){
    box(x,51+6*sin(x/13),1,50,'#976b9b');box(x,62+7*cos(x/22),1,52,'#465b7b');box(x,75+3*sin(x/12),1,30,'#3d7a66');
  }
  box(0,68,128,4,'#293958');box(0,68,128,1,'#ec805e');
  for(let x=5;x<128;x+=18)box(x,70,3,18,'#293958');
  box(40,62,11,29,ink);box(42,62,6,29,'#93514d');
  tile(15,32,54,38,ink);oval(42,34,27,13,ink);oval(42,34,25,11,'#fa573e');tile(17,34,50,34,'#d7333b');
  oval(30,35,13,11,ink);tile(17,35,27,33,ink);oval(30,35,11,9,'#9c203a');box(19,35,23,31,'#ad2840');
  box(19,38,23,7,ink);box(18,37,24,2,'#ff8f55');
  box(48,38,15,2,paper);box(54,38,3,10,paper);box(48,33,15,2,paper);
  tile(22,50,17,10,paper);box(25,53,10,1,ink);box(25,56,7,1,ink);box(44,62,22,2,'#ff8561');
  const u=(t/4+.45)%1,x=round(145-126*u),y=round(37-17*sin(PI*u)+3*sin(6*PI*u));
  if(u<.9){
    tile(x,y,29,19,ink);tile(x+1,y+1,27,17,paper);
    for(let i=0;i<5;i++)box(x+2+i*5,y+15,3,2,i%2?'#2c73a6':'#f64b49');
    line(x,y+1,x+14,y+11,ink);line(x+28,y+1,x+14,y+11,ink);oval(x+14,y+10,3,3,'#ef344b');
    for(let i=0;i<3;i++)box(x+31,y+3+i*5,6+i*4,1,paper);
  }
  for(let i=0;i<62;i++){
    const x=noise(i)*128,y=83+noise(i+1)*15;
    line(x,y,x+3*sin(a*2+i),y-6,i%2?'#2d484a':'#96b35e');
    if(i%3===1)oval(x+3*sin(a*2+i),y-7,2,2,i%2?'#ffbe4b':paper);
  }
  wind([paper,'#ffa456'],9);
}

// The archive opens itself under the library's reading light.
function history_collection(g,t){
  const {box,dot,oval,line,tile,a}=clubPen(g,t),ink='#261933',gold='#ffbb5d',ivory='#fff6bc';
  box(0,0,128,96,ink);
  for(let y of [23,47,71]){
    box(0,y,128,5,'#894039');box(0,y,128,1,'#e3884c');
    let x=0;
    while(x<128){
      const h=12+round(noise(x+y)*7),w=3+round(noise(x+2*y)*5);
      box(x,y-h,w,h,['#873446','#286264','#b66a43','#554475'][x%4]);box(x,y-h+2,w,1,gold);box(x+1,y-h+4,w-2,3,'#f8bf714d');
      x+=w+1;
    }
  }
  box(0,64,128,32,'#703b39');for(let y=67;y<96;y+=8)box(0,y,128,1,'#49293b');
  oval(63,84,56,8,ink);
  for(let i=0;i<44;i++)box(46-i,18+i*1.5,36+2*i,2,'#ffab4737');
  for(let i=0;i<29;i++)dot(noise(i)*86+21,69-(noise(i+13)*48+6*t)%48,ivory);
  box(61,0,5,13,ink);oval(63,17,17,9,ink);oval(63,17,15,7,'#267471');box(44,18,39,6,ink);box(46,20,35,2,gold);oval(63,24,8,2,ivory);
  for(const s of [-1,1])for(let j=0;j<45;j++){
    const x=64+j*s,y=56-6*sin(j*.078);
    box(x,y,1,31,ink);box(x,y,1,29,'#cd4141');box(x,y,1,26,gold);box(x,y,1,22,j<4?'#ebae61':ivory);
    if(j>7&&j<39)for(let k=0;k<4;k++)if(j%7)dot(x,y+5+k*4,k?'#b8714c':'#886044');
  }
  const angle=PI*Math.min(1,((t+1.23)%4)/2.6);
  for(let i=0;i<41;i++){
    const x=64+i*cos(angle),y=56-6*sin(i*.078)-31*(i/41)*sin(angle);
    box(x,y,1,23,'#ce7649');box(x,y,1,21,cos(angle)>0?'#ffeca7':'#f5bd72');
    if(i>4&&i<36&&i%8)for(let k=0;k<4;k++)dot(x,y+5+4*k,'#ae6945');
  }
  box(61,76,5,15,'#cc333f');box(62,77,1,13,'#fe6a39');
}
// Stroke order practice on a page of rice grids.
function about_handwriting(g,t){
  const {box,dot,oval,line,tile,a}=clubPen(g,t),paper='#fff5de',ink='#17263b';
  box(0,0,128,96,'#34656b');
  for(let i=0;i<90;i++)box(noise(i)*127,noise(i+12)*94,12,1,'#183f52');
  tile(10,7,99,93,'#172538');tile(10,4,96,95,'#d79d68');tile(12,1,94,98,paper);
  box(23,13,61,1,'#cd6b62');box(23,73,61,1,'#cd6b62');box(23,14,1,59,'#cd6b62');
  for(let j=2;j<60;j+=3)for(const [dx,dy] of [[30,j],[j,30],[j,j],[60-j,j]])dot(23+dx,13+dy,'#eaa38a');
  box(83,13,1,60,'#cd6b62');
  const strokes=[[[49,22],[58,27]],[[42,33],[55,32],[55,63],[48,58]],[[33,42],[45,41],[39,51],[31,58]],[[72,33],[60,43]],[[56,38],[65,51],[76,58]]];
  const u=(t+4.1)%8;
  let x=75,y=57;
  strokes.forEach((points,j)=>{
    if(u<j)return;
    for(let i=0;i<=52;i++){
      if(i>52*(u-j)*1.28)break;
      const q=i/52*(points.length-1),k=Math.min(points.length-2,floor(q)),d=q-k;
      const [px,py]=points[k],[xx,yy]=points[k+1];
      x=px+(xx-px)*d;y=py+(yy-py)*d;
      oval(x,y,i>44&&j===2?1:2,i<4?1:2,ink);
    }
  });
  if(u>4.8){x+=8*Math.min(1,(u-4.8)*3);y-=7*Math.min(1,(u-4.8)*3)}
  tile(86,76,13,14,'#ca3830');for(let i=0;i<4;i++)box(88+i*3,78,1,7+i%2*3,paper);
  for(let j=0;j<67;j++){
    const w=Math.min(7,round(j*.42));
    box(x+j,y-1.02*j-w,1,w*2+1,'#553f392f');
    box(x+j,y-1.15*j-w,1,w*2+1,ink);
    if(j>2)box(x+j,y-1.15*j-w+1,1,w*2-1,j<16||j===20||j===25?'#f3ab4e':j<28?'#643d43':'#245470');
    if(j>5)box(x+j,y-1.15*j-w+2,1,2,j<16?'#ffec99':'#739ab0');
  }
  line(x+1,y-1,x+9,y-10,ink);oval(x+9,y-10,1,1,ink);
}
// School is out. The swing is still moving.
function double_reduction_thoughts(g,t){
  const {box,dot,oval,line,sky,breeze,tile,wind,a}=clubPen(g,t),ink='#232543',gold='#ffda6b';
  sky(['#ef7964','#ff9656','#ffb454','#ffcf62','#ffdb78','#fff09c'],69);
  oval(76,42,18,18,'#fff7ac');breeze(37+sin(a)*6,29,'#ffe6a1');breeze(105+6*sin(a),48,'#ffd27d');
  for(let i=0;i<18;i++){
    const x=i*8,h=6+round(16*noise(i));
    box(x,70-h,8,h,'#c86563');box(x+1,71-h,3,2,gold);
  }
  box(0,66,128,31,'#744354');box(0,68,128,29,'#eb9850');
  for(let i=0;i<86;i++)box(noise(i)*128,70+noise(i+6)*25,3+noise(i+11)*11,1,i%2?'#a85b46':gold);
  for(let y=0;y<96;y++)box(101+6*sin(y/24),y,9+round(y/8),1,ink);
  for(let j=0;j<10;j++)line(116,43+j,38,7+j*.6,ink);
  for(let i=0;i<54;i++){
    const x=noise(i)*135,y=6+8*sin(x/12)+noise(i+5)*16-8;
    oval(x,y,8,6,ink);oval(x+2,y+3,5,3,'#663449');oval(x,y+5,3,2,'#af493e');
  }
  const dx=round(13*sin(a*2)),dy=round(3*cos(4*a)*-.5);
  oval(56+dx,78,21,2,'#b56744');
  for(const x of [38,70]){
    line(x,9,x+dx,61+dy,ink);line(x+1,9,x+dx+1,61+dy,'#a24233');
  }
  tile(34+dx,60+dy,41,6,ink);box(36+dx,61+dy,37,2,'#e23e32');
  oval(91,87,19,4,'#8b4242');tile(80,63,24,23,ink);oval(92,66,12,7,ink);oval(92,66,10,5,'#eb5434');tile(82,65,20,19,'#d43834');
  tile(85,71,14,11,ink);tile(86,72,12,9,'#ff854c');box(87,74,10,2,gold);
  oval(74,83,9,9,ink);oval(74,83,8,8,'#ffe7aa');oval(74,83,3,3,ink);
  for(let j=0;j<5;j++){const x=74+8*sin(j*PI*.4),y=83+8*cos(j*PI*.4);line(74,83,x,y,ink);oval(x,y,2,2,ink)}
  wind([gold,'#e53c22','#ff9148'],17);
}
// A lantern-lit river crossing from the classical essay.
function classical_chinese_essay(g,t){
  const {dot,box,oval,line,sky,a}=clubPen(g,t),ink='#132537',mist='#ffe3c5';
  sky(['#37618c','#6a90ab','#90aeba','#bbc9bd','#f9dcbd','#f9c6a2','#f4ab8c'],67);
  oval(78,27,16,16,'#ed694e');oval(78,25,15,14,'#ff8865');
  for(let i=0;i<9;i++)box(noise(i)*115+sin(a)*4,16+noise(i+21)*27,14+i*3,1,mist);
  for(let j=0;j<3;j++)for(let x=0;x<128;x++){
    const h=round((18+12*cos(x*.084+j)+4*sin(x*.35))*(1+.33*cos(x*.05))*(1-.2*j)+3*noise(x+j));
    box(x,59+j*3-h,1,h+3,['#849ba5','#4c7185','#244358'][j]);
  }
  box(0,64,128,32,'#6a929d');
  for(let i=0;i<99;i++){
    const x=noise(i)*128+4*sin(a*3+i),y=noise(i+12)*31+64;
    box(x,y,1+i%9,1,Math.abs(x-78)<12?'#ffc482':i%2?'#395b72':'#9fb1af');
  }
  const x=63+round(6*cos(a)),y=74+round(1.4*sin(4*a));
  oval(x,y+6,29,1,mist);for(let i=0;i<6;i++)box(x-27+i*2,y+i,55-4*i,1,ink);
  oval(x-3,y-3,14,10,ink);oval(x-4,y-4,12,8,'#92554b');box(x-16,y-5,25,4,'#4e3444');
  oval(x-11,y-4,5,8,ink);line(x-24,y-18,x-24,y,ink);line(x-27,y-18,x-20,y-18,ink);oval(x-25,y-12,6,7,'#ffab5639');oval(x-25,y-12,3,4,'#ff6441');box(x-26,y-15,2,6,'#ffe992');
  oval(x+16,y-11,3,3,ink);for(let j=0;j<5;j++)box(x+15-j,y-8+j*2,j*2+3,2,ink);
  for(let i=0;i<4;i++)box(x+16-2*i,y-15+i,1+4*i,1,ink);
  line(x+12,y-16,x+29+9*sin(a*2),y+10,ink);
  for(let i=0;i<3;i++){
    const b=44+i*9+round(10*sin(a)),c=16+i%2*4,k=2*sin(a*6+i);
    line(b,c,b-3,c-k,ink);line(b,c,b+3,c-k,ink);
  }
  for(let j=0;j<8;j++)line(0,56+j,39,0+j,ink);
  for(let i=0;i<32;i++){
    const x=noise(i)*46,y=47-1.22*x+noise(i+3)*11;
    for(let j=0;j<3;j++)line(x,y+j,x+14+sin(a*2+i)*2,y+noise(i+52)*22-5,ink);
  }
}
// Reader mail on a pocket terminal.
function wechat_mp_qa(g,t){
  const {dot,box,oval,line,sky,tile,stamp,a}=clubPen(g,t),ink='#272448',milk='#fffadc';
  sky(['#3453aa','#3a71d0','#4f97e4','#62cae5','#8de2d8']);
  for(let x=0;x<128;x+=8)box(x,0,1,96,'#fffaff26');
  for(let y=0;y<96;y+=8)box(0,y,128,1,'#fffaff26');
  oval(66,90,49,5,'#395a9477');
  tile(28,5,73,85,ink);tile(30,7,69,81,'#927fb5');tile(30,7,67,78,'#ffd9ba');box(32,8,62,3,milk);
  tile(36,15,55,51,ink);tile(39,18,49,45,'#236784');box(40,20,47,39,'#288d94');
  for(let i=0;i<12;i++)box(39,19+i*4,49,1,'#59cdc1');
  for(let s of [-1,1]){
    const x=63+9*s;
    if(sin(a*3)>.85)box(x-3,39,6,2,milk);else tile(x-2,34,5,10,milk);
    box(x-3+s*4,46,6,2,'#ffad83');
  }
  line(60,48,63,50,ink);line(63,50,67,48,ink);
  box(42,69,5,13,ink);box(38,73,13,5,ink);oval(84,73,5,5,ink);oval(84,72,4,4,'#f26367');oval(72,78,4,4,ink);oval(72,77,3,3,'#e35c78');
  for(let i=0;i<2;i++){
    const x=i?84:9,y=round((i?41:9)+4*sin(a*2+i*3)),c=i?'#ffdb66':milk;
    tile(x,y,35,31,ink);tile(x+2,y+2,31,27,c);
    for(let k=0;k<7;k++)box(x+7+i*14,y+28+k,9-k,1,k>5?ink:c);
    if(sin(2*a+i*PI)<-.67)for(let j=0;j<3;j++)oval(x+9+j*8,y+17+2*sin(a*8+j),2,2,ink);
    else stamp(x+9,y+5,i?['  ##  ',' #  # ','#    #','#    #','######','#    #','#    #']:[' #### ','#    #','#    #','#    #','#  # #','#   # ',' ### #'],ink,3);
  }
}

// The science series shares only its brushes. Everything is rasterized on the 128 x 96 grid.
function studyPen(g,t){
  const p=pen(g),{box,line,dot,oval}=p,a=PI*t/4;
  function poly(c,...v){
    const n=v.length;
    let low=96,high=0;
    for(let i=1;i<n;i+=2){low=Math.min(low,v[i]);high=Math.max(high,v[i])}
    for(let y=Math.max(0,Math.ceil(low));y<Math.min(96,high);y++){
      const xs=[];
      for(let i=0;i<n;i+=2){
        const j=(i+2)%n,b=v[i+1],d=v[j+1];
        if((b<=y)!==(d<=y))xs.push(round(v[i]+(y-b)*(v[j]-v[i])/(d-b)));
      }
      xs.sort((x,y)=>x-y);
      for(let k=0;k<xs.length;k+=2)box(xs[k],y,xs[k+1]-xs[k]+1,1,c);
    }
  }
  function wash(colors,y=0,end=96){
    const palette=colors.split(' '),h=(end-y)/palette.length;
    palette.forEach((c,i)=>box(0,round(y+i*h),128,Math.ceil(h)+1,'#'+c));
  }
  function shine(x,y,r,c='#fff9cb'){
    box(x-r,y,r*2+1,1,c);box(x,y-r,1,2*r+1,c);dot(x,y,'#ffffff');
  }
  function sphere(x,y,r,palette){
    const [dark,base,lit,hi]=palette.split(' ').map(c=>'#'+c);
    oval(x,y,r,r,dark);oval(x,y-1,r-1,r-1,base);
    oval(x-r*.2,y-r*.3,round(r*.64),round(r*.62),lit);
    oval(x-r*.35,y-r*.5,floor(r*.23),floor(r*.18),hi);
    line(x,y+r-1,x+r*.48,y+r-2,lit);
  }
  return {...p,poly,wash,shine,sphere,a};
}

// Wind over a glacial valley. Two cabins pass each other on the mountainside.
function geography_notes(g,t){
  const {box,dot,line,oval,tile,poly,wash,a}=studyPen(g,t);
  wash('2a7fc3 3fa0d7 58b9e4 83d9e7 b6ebe3 fff0d4',0,59);
  for(let i=0;i<6;i++){
    const x=(i*46)%168-14+8*sin(a),y=7+noise(i)*28;
    for(let j=0;j<4;j++)oval(x+j*5,y-j%2,6,1+round(5*noise(j+i)),'#fff7dc');
    box(x-10,y+2,35,2,'#d7f0ef');
  }
  for(const [x,h,w] of [[10,32,39],[104,21,40],[42,12,47]]){
    poly('#597aaf',x-w,65,x-15,h+16,x-10,h+13,x,h,x+8,h+8,x+11,h+9,x+w,65);
    poly('#84b2cc',x-w,65,x,h,x-2,h+18,x+2,h+15,x-6,h+38);
    poly('#cef2f7',x-18,h+20,x-10,h+13,x,h,x+10,h+9,x+18,h+20,x+7,h+14,x+4,h+18,x-2,h+11,x-9,h+22,x-9,h+15);
    poly('#fffbea',x-16,h+18,x,h,x-3,h+9,x-10,h+14);
    for(let j=0;j<7;j++)line(x+3+j,h+22+j*3,x+8+j,h+28+j*3,'#4a729e');
  }
  wash('9aeddf 55d0cd 33b7c1 2794ae 21739c',55);
  for(let i=0;i<70;i++)box(128*noise(i)+4*cos(a*2+i),55+noise(i*3)*40,2+7*noise(i+91),1,i%3?'#9bf3da88':'#fffbc9');
  for(let k=0;k<3;k++)for(let x=0;x<128;x++){
    const y=round(62+k*10-Math.abs(x-56)*.39+3*sin(x*.08+k)+noise(x)*2);
    if(Math.abs(x-59)<7+k*18)continue;
    box(x,y,1,65+k*11-y,['#418285','#2b7168','#115059'][k]);
    if(k===1)box(x,y,1,4,'#89c75a');
  }
  for(let i=0;i<23;i++){
    const x=i<12?i*3:94+(i-12)*4,y=73+noise(i)*20,h=8+round(Math.abs(x-64)*noise(i+73)*.65);
    box(x,y-h,1,h,'#112c41');
    for(let j=0;j<4;j++){
      const b=y-h+h*j*.18,w=h*(.08+j*.025);
      poly('#153e4f',x,b,x-w,b+h*.46,x+w,b+h*.46);
      poly('#328169',x,b,x-w,b+h*.46,x,b+h*.34);
    }
  }
  for(const s of [-1,1]){
    const y=x=>19+.25*x+4*sin(x*PI/128)+s*4;
    for(let x=0;x<128;x++)dot(x,y(x),'#192f48');
    const x=round(64+s*43*sin(a+.94)),b=round(y(x));
    if(x<-14||x>142)continue;
    const ink='#172c41',w=s===1?9:12;
    box(x-3,b-1,7,3,ink);line(x-2,b,x+2,b+6,ink);box(x+2,b+5,1,5,ink);
    tile(x-w,b+8,2*w+1,19,ink);tile(x-w+1,b+9,2*w-1,16,'#df3742');
    box(x-w+1,b+9,w+2,16,'#ff6e45');box(x-w,b+8,2*w+1,2,'#fff7d2');
    box(x-w+1,b+11,2*w-1,9,ink);
    for(let j=-1;j<=1;j++){
      const l=x+round(w*.6)*j-floor(w*.22);
      box(l,b+12,round(w*.46),6,j===1?'#378397':'#92e7e5');
      line(l,b+15,l+3,b+12,'#fffad4');
    }
    box(x-w+1,b+20,2*w-2,1,'#fff7cb');box(x-3,b+22,6,1,'#ffc267');
  }
}

// A pulse of light passes from one quartz face to the next.
function crystal_problem_tips(g,t){
  const {box,dot,line,oval,poly,wash,shine,a}=studyPen(g,t);
  wash('150f31 201344 302060 413186 38459a 3285ae 73d8d8 1895aa');
  oval(60,52,47,42,'#7482ff33');oval(60,54,33,34,'#62f9ff32');
  for(let i=0;i<20;i++){
    const x=i*7,y=8+round((Math.abs(x-64)*.55+8)*noise(i));
    poly('#181437',x-14,0,x,y,x+11,0);poly('#251949',x,y,x+4,0,x+10,0);
  }
  for(let i=0;i<56;i++){
    const x=noise(i+64)*128,y=(noise(i+7)*87-87*(t%8)/8+87)%87;
    if(cos(a*3+i)>.25)dot(x,y,'#b9fff6');
  }
  wash('5976bf 3b448d 272657 1f173b',72);
  for(let i=0;i<38;i++)box(64+(noise(i)-.5)*90+6*sin(a*2+i),73+noise(i+26)*21,3+noise(i+11)*10,1,i%2?'#3ed8e2':'#bcaaff');
  function shard(x,y,r,lean,h,n){
    const b=x+lean,c=y-h,m=c+r*1.55,l=b-r,u=b+r;
    const pal=n%2?['#7438c8','#a959ed','#f0a2f6','#8776f8']:['#3054be','#3b94eb','#66ffec','#54ceff'];
    poly(pal[0],x-r,y,l,m,b,c,u,m,x+r,y);
    poly(pal[1],x-r,y,l,m,b+1,m+3,x+1,y);
    poly(pal[3],l,m,b,c,b+1,m+3);
    poly(pal[2],l,m,b,c,b-3,m);
    poly('#ffffff79',b+1,m+3,u,m,b,c);
    poly('#361e9299',x-r,y,l,m+7,x+r,y-7,x+r,y);
    line(l,m,x-r,y,pal[2]);line(b+1,m+3,x+1,y,pal[3]);
    line(l,m,b,c,'#fffaef');line(b,c,u,m,pal[2]);line(u,m,b+1,m+3,pal[2]);
    const f=(a*2/(PI*2)+noise(n))%1;
    const v=m+f*(y-m);
    line(l-lean*f,v,b-lean*f,v+2,'#ffffff67');
    if(f<.32)shine(b+1-lean*f,v+2,round(3*sin(f*PI/.32)));
  }
  oval(64,74,42,5,'#151437');
  [[42,70,10,-13,39],[78,72,12,15,51],[57,72,15,-1,62],[48,73,8,-15,24],[76,74,11,-6,37],[83,75,8,18,31],[56,77,6,-4,19],[67,76,6,4,16]].forEach((v,i)=>shard(...v,i));
  for(let i=0;i<40;i++){
    const x=64+(noise(i)-.5)*86,y=74+noise(i+30)*6;
    oval(x,y,round(3+3*noise(i+7)),2,'#251949');line(x-2,y-1,x+1,y-2,'#8052ba');
  }
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const x=64+s*(48+i*3),h=14+noise(i+s)*30;
    poly('#100e2a',x-9,96,x+3*s,96-h,x+11,96);
  }
}

// A rotating tetrahedral methane model on a brass turntable.
function hybridization_tips_1(g,t){
  const {box,line,oval,tile,poly,wash,sphere,a}=studyPen(g,t);
  wash('182739 163745 1e4c52 205d58 267465 49916c 6dae75 488368');
  for(let x=0;x<128;x+=14){box(x,0,1,78,'#99ffe316');box(0,x,128,1,'#99ffe316')}
  for(let i=0;i<4;i++)poly('#ffe68009',50-i*5,0,78+i*5,0,111+i*8,82,17-i*8,82);
  box(0,76,128,20,'#853f37');box(0,76,128,3,'#f7b563');
  for(let i=0;i<45;i++)box(noise(i)*128,80+noise(i+7)*16,3+noise(i+8)*24,1,'#f3b4515e');
  for(const x of [8,117]){
    tile(x-6,45,15,31,'#173444');tile(x-5,45,13,29,'#386063');
    box(x-2,36,7,11,'#70c0ac');box(x-3,36,9,3,'#f0bd71');box(x-4,53,11,19,'#213b48');box(x-4,58,11,8,'#ecddaf');box(x-4,46,2,12,'#b6f4da');
  }
  oval(61,86,42,6,'#482736');
  for(const [y,w,c] of [[84,38,'#392036'],[82,37,'#a65a33'],[80,37,'#f5ad4c'],[78,36,'#62403a'],[77,32,'#354348']])oval(64,y,w,6,c);
  box(60,43,9,36,'#713834');box(61,43,5,36,'#ed9c44');box(62,43,2,35,'#fff7ae');
  const cx=64,cy=45;
  const groups=[[0,-1,0]];
  for(let j=0;j<3;j++)groups.push([.943*cos(a+j*PI*2/3),1/3,.943*sin(a+j*PI*2/3)]);
  const atoms=groups.map(([x,y,z])=>[cx+round(x*35),cy+round(35*(y*.89+z*.45)),z*.89-y*.45]).sort((u,v)=>u[2]-v[2]);
  function hydrogen([x,y,z]){
    for(let i=-3;i<=3;i++){
      const c=['#2b2030','#9b4d25','#ffdc6c','#ffffcb','#ffc341','#a06333','#492d2c'][i+3];
      line(cx+i,cy,x+i,y,c);line(cx,cy+i,x,y+i,c);
    }
    sphere(x,y,round(9+z*2),'283344 72b3bc dff6d5 fffff1');
  }
  atoms.filter(p=>p[2]<0).forEach(hydrogen);
  sphere(cx,cy,14,'191933 30344c 597586 b0ebe7');
  atoms.filter(p=>p[2]>=0).forEach(hydrogen);
  for(let i=0;i<30;i++)if(sin(a*2+i)>0)box(20+noise(i)*84+4*sin(a+i),noise(i+9)*74,1,1,'#ffeb98');
}


// The coloured cells of a rose window fill up clockwise, one possible colouring at a time.
function addition_multiplication_principle(g,t){
  const {box,dot,line,oval,tile,poly,wash,shine,a}=studyPen(g,t),ink='#261d43';
  wash('1c1938 29204a 423360 624673 8c5b72 b47973');
  for(let j=0;j<15;j++){
    box(0,j*7,128,1,'#16153548');
    for(let i=j%2*8;i<128;i+=16)box(i,j*7,1,7,'#16153548');
  }
  for(const x of [5,123]){
    box(x-5,14,11,74,ink);box(x-4,16,9,69,'#6f4b63');
    box(x-3,18,2,66,'#ce8569');box(x+1,18,3,66,'#37274a');
    for(const h of [10,16,79,84]){
      tile(x-8,h,17,6,ink);box(x-7,h+1,15,2,'#e9a976');box(x-6,h+3,14,1,'#955965');
    }
  }
  for(const [r,c] of [[47,ink],[45,'#ad6261'],[44,'#ffcc80'],[43,'#632f50'],[41,ink],[39,'#edb66f'],[38,ink]])oval(64,46,r,r,c);
  const colors=['#ea4278','#247fe7','#20b9a7','#674ac9','#fb724d','#247fe7','#ed4d7d','#20b9a7','#674ac9','#ff8d41','#20b9a7','#3083e8'];
  const step=Math.floor((t+2.75)%4*4),turn=floor((t+2.75)%8/4);
  function pt(th,r){return [64+round(sin(th)*r),46-round(cos(th)*r)]}
  for(let i=0;i<12;i++){
    const th=i*PI/6,k=(i+turn*3)%12;
    const [x,y]=pt(th,35),[u,v]=pt(th,16);
    const hot=i<=step;
    const P=[...pt(th,11),...pt(th-.214,23),x,y,...pt(th+.214,23)];
    poly(hot?colors[k]:'#433953',...P);
    poly(hot?'#fffce08a':'#feb16b24',u,v,...pt(th-.214,23),x,y,...pt(th,25));
    line(u,v,x,y,hot?'#fffdc8ba':'#bb9e9760');
    const [px,py]=pt(th+PI/12,31);
    oval(px,py,4,4,hot?colors[(k+5)%12]:'#554667');
    oval(px-1,py-1,2,2,hot?'#fffacb74':'#826279');
    const [gx,gy]=pt(th,41);
    oval(gx,gy,2,2,ink);dot(gx,gy,'#fbe78c');
    if(i===step)shine(...pt(th,23),5);
  }
  oval(64,46,11,11,'#ffcd5d');oval(64,46,9,9,'#f66d40');oval(64,46,6,6,'#fff196');
  shine(64,46,3);
  poly('#ffda7952',43,18,65,9,19,95,0,95);poly('#fff3a32f',93,17,101,29,57,96,44,96);
  for(let j=0;j<30;j++)if(cos(a*3+j)>.1)dot(6+noise(j)*114+2*sin(j+a),noise(j+23)*87+6*sin(a+j),'#ffe1b1');
}

// An early atom in a cabinet of curiosities. The moving point leaves a cloud in place of its track.
function planetary_to_schrodinger_1(g,t){
  const {box,dot,line,oval,tile,wash,sphere,a}=studyPen(g,t);
  wash('0d1331 15183d 221e50 30265e 593768 94526f');
  for(let i=0;i<75;i++)dot(noise(i)*128,noise(i+2)*82,sin(a*2+i)>.5?'#c1f3ff':'#5557a2');
  for(let i=0;i<5;i++)oval(64,45,51-i*6,40-i*5,'#9047ff12');
  for(let k=0;k<2;k++){
    const x=k?112:-10;
    for(let i=0;i<6;i++){
      const y=78-i*11,w=19+round(noise(k*6+i)*8);
      tile(x,y,w,11,'#14112e');
      box(x+1,y+1,w-2,8,['#50284c','#324171','#712b49'][i%3]);
      box(x+(k?2:1),y+2,w-4,6,'#c47b5d');box(x+3,y+2,w-7,4,'#f3c783');
      box(x+4,y+4,w-8,1,'#ce9067');
      box(x+k*2,y+1,w-3,1,'#ffb458');
    }
  }
  box(0,84,128,12,'#16162b');
  for(let i=0;i<6;i++)oval(64,86-i*2,32-i*3,5,['#7d3541','#f1a746','#7f3746','#b9653a','#3f203d','#e18b42'][i]);
  oval(64,76,15,3,'#ffe49a');
  for(let i=0;i<11;i++)line(55+i*2,76,33+i*6,23,'#60eff515');
  const u=.5+.5*cos(a);
  for(let i=0;i<205;i++){
    const theta=i*2.4+a*(i%3+1),r=(1-noise(i*7)**1.8)*32;
    if(noise(i+42)>u*.85)dot(64+r*cos(theta),42+r*sin(theta),'#7cfcec9f');
  }
  function orbit(front){
    for(let k=0;k<3;k++){
      const angle=PI*k/3+.15+.2*sin(a);
      const locate=q=>{
        const x=37*cos(q),y=14*sin(q);
        return [64+x*cos(angle)-y*sin(angle),42+x*sin(angle)+y*cos(angle)];
      };
      for(let j=0;j<=112;j++){
        if(u<noise(7*j+k)*.78)continue;
        const q=PI*(j/112+(front?0:1));
        dot(...locate(q),front?'#bbffe9':'#5899cf');
      }
      const q=3*a+PI*2*k/3;
      if((sin(q)>=0)!==front)continue;
      for(let i=0;i<8;i++)oval(...locate(q-i*.053),2,2,'#51ddff45');
      const [x,y]=locate(q);
      oval(x,y,6,6,'#81fff032');sphere(x,y,3,'3981c6 26e4f0 c5ffef ffffff');
    }
  }
  orbit(false);
  oval(64,42,17,17,'#ff6b4f36');oval(64,42,13,13,'#ff985138');
  for(const [x,y,k] of [[63,36,0],[58,44,1],[69,43,1],[64,46,0],[65,41,1]])
    sphere(x,y,5,k?'a43148 f7652b ffbf45 fffdc5':'5f3d9b 9d75f2 f0c5ff ffffff');
  orbit(true);
}

// Light meets the surface of the sea. The two outgoing rays follow reflection and Snell's law.
function physics_olympiad_optics(g,t){
  const {box,dot,line,oval,poly,wash,shine,a}=studyPen(g,t);
  wash('343a7a 5b568e 9472a2 d68897 f69a84 ffbb77 ffd894',0,43);
  oval(95,36,18,18,'#ffdda64d');oval(95,36,12,12,'#fff1b5');
  for(let i=0;i<19;i++)box(noise(i)*136-9+sin(a+i)*3,12+noise(i+6)*27,6+noise(i+55)*19,1,'#ffdfb7b0');
  for(let x=0;x<128;x++){
    const y=round(39+sin(.15*x)*1.7+cos(.22*x)*1.2+noise(x));
    box(x,y,1,6,'#79507b');
  }
  wash('42c8c2 2eabb8 2185a7 126090 104378 163260',43);
  for(let i=0;i<8;i++){
    const x=i*22-9+3*sin(a+i);
    poly('#b1fff321',x,44,x+10,44,x+38,95,x+35,95);
  }
  for(let i=0;i<26;i++)box((noise(i)*148+t*18.5)%148-8,43+noise(i+4)*6,4+noise(i+11)*12,1,i%3?'#a8ffff':'#fff8ce');
  poly('#17274f',0,30,12,28,26,30,40,46,0,54);
  for(let i=0;i<30;i++)oval(noise(i)*25,34+noise(i+56)*9,4,2,i%3?'#293152':'#464270');
  const ink='#302347';
  poly(ink,10,34,14,13,24,13,28,34);
  poly('#ffe9bd',12,33,15,14,23,14,26,33);
  for(let i=0;i<2;i++)box(14-i,18+i*8,11+i*2,4,'#dc4944');
  box(12,6,15,10,ink);box(14,8,11,5,'#ffb14f');box(17,8,7,5,'#fff7c7');
  poly(ink,9,7,19,1,29,7);box(9,14,21,2,ink);box(18,27,3,6,ink);
  const x=round(64+13*sin(a)),y=43,dx=x-22,theta=Math.atan2(dx,32),s=Math.asin(sin(theta)/1.333);
  function light(u,v,b,h,c){
    for(let i=-2;i<=2;i++)line(u,v+i,b,h+i,i?'#fff4a139':c);
  }
  light(22,11,x,y,'#fffddb');light(x,y,x+dx*1.5,y-48,'#fff6b8');
  light(x,y,x+54*Math.tan(s),97,'#c5fff4');
  shine(x,y,4);shine(22,11,3);
  for(let i=0;i<7;i++){
    const x=(i*27+t*19)%152-12,y=59+19*noise(i)+sin(a*3+i)*2,r=i<4?4:6;
    poly('#ee6a55',x-r+2,y,x-r-4,y-3,x-r-4,y+4);
    oval(x,y,r,r-2,'#ff9756');box(x-2,y-r+2,2,r*2-3,'#ffeac4');
    dot(x+r-2,y-1,ink);
  }
  for(let i=0;i<26;i++){
    const x=noise(i*5)*127,y=round(91+sin(x*.09)*5);
    oval(x,y+4,7,6,'#0c2546');
    if(i%3===1)for(let j=0;j<14;j++)box(x+1.5*sin(a*2+i+j*.45),y-j,3,1,i%2?'#0d5365':'#146477');
  }
}


// After school, just above the last train. The instrument is from the reader's letter.
function high_school_confusion(g,t){
  const {box,dot,line,oval,tile,poly,wash,a}=studyPen(g,t);
  const deep='#201c3a',shade='#443259',rim='#fa966f';
  wash('38366d 5d4e8a 845e93 b06f91 dd7480 f79076 ffad72 ffd078 ffd989',0,62);
  for(let i=0;i<36;i++){
    const x=noise(i+90)*160-15+6*sin(a+i),y=noise(i+256)*47;
    const c=y>25?'#ffd581':'#ee91947e';
    box(x,y,4+noise(i+12)*29,1,c);
    if(i%3===1)oval(x+9,y-1,10,2,c);
  }
  oval(85,41,27,27,'#ffb3444a');oval(85,41,19,19,'#ffd05b9e');oval(85,41,15,15,'#fff9ba');
  for(let j=0;j<2;j++)for(let i=0;i<26;i++){
    const x=i*6-4+j*2,y=round(43+9*j+noise(i+j+6)*16);
    const c=j?'#593d67':'#a4596d';
    box(x,y,7,33,c);box(x+2,y-2,3,2,c);box(x,y,1,16,'#ffb07f');
    for(let k=0;k<3;k++)if(noise(k*4+i)>.59)box(x+2,y+3+k*4,3,1,'#ffc478');
  }
  for(let n=0;n<4;n++){
    const x=(t*36+n*28+38)%288-28;
    tile(x,56,27,9,'#963e56');box(x+1,57,25,5,'#f99b65');
    for(let i=0;i<5;i++)box(x+2+i*5,58,3,3,'#fff4ac');
    box(x+4,63,19,1,'#5a3154');
  }
  box(0,65,128,13,shade);box(0,66,128,1,rim);
  for(let i=0;i<5;i++){
    const x=(t*18+8*i)%144-7,y=16+i%3*3+2*sin(a*2+i);
    const h=round(2*sin(a*7+i));
    line(x-3,y+h,x,y+1,deep);line(x,y+1,x+3,y+h,deep);
  }
  for(let i=0;i<4;i++){
    const y=6*i+4;
    for(let x=0;x<128;x++)dot(x,y+sin(x*.022)*10,'#453153');
  }
  box(10,0,4,76,deep);box(14,0,1,76,rim);box(1,9,26,3,deep);
  for(const x of [3,8,17,23])box(x,6,2,3,deep);
  box(0,43,128,2,deep);box(0,43,128,1,'#574760');box(0,63,128,1,deep);
  for(let x=4;x<128;x+=25)box(x,44,2,31,deep);
  box(0,74,128,24,deep);box(0,74,128,2,'#f38f6e');box(0,76,128,4,'#6c3e62');
  for(let i=0;i<26;i++)box(noise(i)*128,83+noise(i+2)*11,13,1,'#362748');
  // Seated figure in a school jacket, watching the sunset.
  oval(48,76,24,3,deep);
  oval(48,32,10,11,deep);oval(46,29,10,8,deep);oval(51,30,8,7,deep);
  for(let i=0;i<5;i++)poly(deep,40+i*4,29,38+i*4,39+noise(i)*4,46+i*4,34);
  line(49,20,57,23,rim);line(57,23,59,30,rim);box(58,31,2,4,'#e18a70');
  box(47,40,6,6,deep);
  poly(deep,44,41,54,41,61,46,67,65,74,71,73,74,65,73,58,63,61,75,32,75,36,47);
  poly('#464168',41,44,55,43,59,48,54,65,38,68,36,49);
  poly('#343258',36,55,51,60,56,55,52,65,35,71);
  poly('#f3c78e',39,44,45,41,56,42,59,46,49,51);
  poly(shade,42,44,54,43,58,46,49,49);
  line(56,42,61,46,rim);line(61,46,67,65,rim);line(67,65,73,70,rim);
  // A red double-cutaway electric guitar lying across the ledge.
  for(const [x,y,w,h] of [[35,70,10,8],[41,64,8,9],[44,72,8,7],[50,64,6,5]]){
    oval(x,y,w,h,deep);oval(x,y,w-1,h-1,'#aa304b');oval(x,y-2,w-2,h-3,'#e95746');
  }
  oval(43,67,5,6,'#ffc175');oval(46,65,4,4,'#ffefb6');box(36,66,3,7,deep);
  for(let j=0;j<6;j++)line(42,65+j,78,48+j,[deep,'#dd8647','#3d2241','#98514b','#502e46',deep][j]);
  for(let j=0;j<10;j++)line(46+3*j,65-j*1.4,47+3*j,68-j*1.4,'#f0ac74');
  poly(deep,75,49,86,42,88,48,78,54);poly('#bd4e40',76,49,85,44,86,47,78,52);
  for(let j=0;j<3;j++)box(77+3*j,45-j*2,2,3,deep);
  for(const x of [0,112,121,124])for(let i=0;i<7;i++){
    const u=x+(i-3)*4,y=70-noise(x+i)*21;
    line(x,82,u,y,deep);oval(u,y,3,4,deep);
  }
}

// A mock paper in a shaft of morning light. Steam curls past the alarm clock.
function about_semifinals(g,t){
  const {box,line,oval,tile,poly,wash,a}=studyPen(g,t);
  const dark='#44263b',ink='#655069',gold='#ffbd69';
  wash('58839b 71b8c8 a4d9c7 d6edc5 fff7c9',0,33);
  for(let i=0;i<21;i++)oval(noise(i)*128,25+6*sin(i)+sin(a+i),11,6,i%2?'#77ae76':'#b6ce6c');
  for(let x=4;x<128;x+=56){box(x,0,6,36,dark);box(x+3,0,3,36,'#eb9d67')}
  box(0,31,128,9,dark);box(0,31,128,3,'#ffdf7f');
  wash('c8754b d78558 e49258 f5ac67 ef9b5a dd824b c46444',38);
  for(let i=0;i<72;i++)box(noise(i)*128,39+noise(i+8)*56,5+noise(i+33)*25,1,i%2?'#ffee9e51':'#72314d37');
  poly('#ffeb9844',13,36,58,36,85,96,28,96);
  poly('#ffeb9844',68,36,117,36,128,96,97,96);
  oval(31,50,26,5,'#93454c');
  for(const i of [-1,1]){
    const x=34+i*14;
    box(x,41,4,9,dark);line(x,13,34+i*9,18,dark);
    oval(x,12,9,6,dark);oval(x,12,8,5,'#df4a3a');oval(x-2,10,4,2,'#ff9658');
  }
  line(33,9,33,16,dark);box(30,9,7,3,dark);
  for(const [r,c] of [[20,dark],[19,'#ec5943'],[17,'#ff9d58'],[16,dark],[15,'#ffedb8']])oval(34,29,r,r,c);
  for(let i=0;i<12;i++){
    const x=i*PI/6;
    line(34+11*cos(x),29+11*sin(x),34+13*cos(x),29+13*sin(x),ink);
  }
  line(34,29,28,21,dark);line(34,29,40,25,dark);
  line(34,29,34+11*sin(a),29-11*cos(a),'#ea4d3e');oval(34,29,2,2,dark);
  poly('#7132476e',11,54,75,40,107,79,39,98);poly(dark,17,54,76,39,103,80,37,98);
  poly('#d8a971',19,54,76,40,101,80,37,96);poly('#fff1c4',17,53,76,38,101,77,36,94);
  for(let i=0;i<5;i++){
    const x=35+i*6;line(x,54-i*1.5,x+3,53-i*1.5,dark);line(x,55-i*1.5,x+3,54-i*1.5,dark);
  }
  line(27,61,77,48,'#d28468');
  for(let i=0;i<6;i++){
    const x=31+i*2,y=65+i*4,w=i%3===2?20:30;
    line(x,y,x+w,y-w/4,ink);line(x+5,y+1,x+w-6,y+1-(w-11)/4,'#dda783');
  }
  line(69,71,72,58,dark);line(72,58,85,67,dark);line(69,71,85,67,dark);oval(72,58,2,2,ink);
  for(let i=0;i<6;i++)line(54,85+i,94,73+i,[dark,'#ff9e2f','#ffe687',gold,'#cf6730',dark][i]);
  poly('#ffdc9b',46,90,54,85,54,90);box(45,89,4,2,ink);box(93,73,4,6,'#de495a');
  oval(100,58,20,5,'#923e42');
  oval(118,44,9,9,dark);oval(118,44,7,7,'#ffeea3');oval(118,44,5,5,'#ac6245');
  tile(88,33,29,25,dark);tile(89,34,27,23,'#309394');box(94,34,21,21,'#69cdb2');box(110,37,3,14,'#cde696');
  oval(102,33,14,4,'#ffefbc');oval(102,33,12,3,dark);oval(103,34,9,2,'#a95b43');box(99,33,7,1,gold);
  for(let i=0;i<3;i++)for(let j=0;j<19;j++){
    const v=(j+t*9.5+6*i)%19;
    box(95+6*i+2*sin(v*.5-a*3+i),28-v,2,1,v>12?'#fffdeb6b':'#fff9ccca');
  }
  for(let i=0;i<13;i++)box(66+15*sin(i+.2)+3*cos(a+i),19+12*cos(i*5)+3*sin(a+i),1,1,'#fffbd2');
}

// Modern physics on the exam. Flight 39 crosses the terminator.
function physics_olympiad_39_prelim(g,t){
  const {box,dot,line,oval,poly,wash,shine,a}=studyPen(g,t),ink='#141638';
  wash('101134 171b4a 23285f 35377c 555095 7768ae 927bbb');
  for(let i=0;i<62;i++){
    const x=noise(i)*127,y=(noise(i+9)*96+t*12*(1+i%2))%96;
    if(i%14===0)shine(x,y,1+round(cos(a*3+i)));else box(x,y,1,i%4===3?2:1,'#b9d5ff');
  }
  oval(98,23,14,14,'#fab585');oval(95,21,12,12,'#ffd997');
  for(const [x,y,r] of [[92,17,3],[101,22,2],[96,28,3]])oval(x,y,r,r-1,'#eda779');
  for(let x=0;x<128;x++){
    const y=round(64+.0043*(x-22)**2);
    box(x,y,1,36,'#336bc9');box(x,y-4,1,5,'#64cef4');box(x,y-1,1,2,'#fffbe2');
    box(x,y+7+sin(x*.19)*3,1,3+noise(x)*4,'#93d8ee');
    box(x,y+15+sin(x*.11)*4,1,2+noise(x)*6,'#418eb8');
  }
  const x=61+round(2*cos(a)),y=7+round(2*sin(a*2));
  for(let i=0;i<18;i++){
    const v=(t*24+i*2)%36;
    oval(x+sin(i*4)*(v*.48+1),y+63+v,round(2+v*.27),round(2+v*.28),i%2?'#ff9e59':'#ffce6c');
  }
  for(let j=0;j<3;j++){
    const w=10-j*3;
    poly(['#fa6437','#ffce3a','#fff9a8'][j],x-w,y+59,x+w,y+59,x,y+84-j*4+sin(a*13+j)*4);
  }
  for(const s of [-1,1]){
    poly(ink,x+7*s,y+34,x+21*s,y+53,x+22*s,y+67,x+7*s,y+59);
    poly('#e84243',x+8*s,y+38,x+19*s,y+54,x+20*s,y+63,x+8*s,y+57);
    line(x+19*s,y+54,x+20*s,y+62,'#ffb947');
  }
  box(x-9,y+57,19,7,ink);box(x-7,y+59,15,3,'#8187ad');
  for(let i=0;i<59;i++){
    const w=round(Math.min(12,1+Math.sqrt(i)*1.1+i*.29,12-Math.max(0,i-47)*.24));
    box(x-w,y+i,2*w+1,1,ink);
    if(i>1&&i<57){
      const red=i<15||i>=52;
      box(x-w+1,y+i,2*w-1,1,red?'#ad2944':'#8390bc');
      box(x-w+1,y+i,round(w*1.4),1,red?'#f94742':'#fff9d7');
      box(x-w+3,y+i,2,1,red?'#ffaf6a':'#ffffff');
    }
  }
  for(const [r,c] of [[9,ink],[8,'#7f91b0'],[6,ink],[5,'#1a819e']])oval(x,y+26,r,r,c);
  line(x-4,y+26,x,y+22,'#c2fcff');line(x-2,y+29,x+3,y+24,'#8df2ed');
  for(const [j,digit] of [[-7,[7,1,7,1,7]],[1,[7,5,7,1,7]]])digit.forEach((bits,i)=>{
    for(let k=0;k<3;k++)if(bits&(4>>k))box(x+j+2*k,y+38+2*i,2,2,'#233056');
  });
}

// In the physics club, momentum travels through a row of steel spheres.
function physics_olympiad_intro_1(g,t){
  const {box,line,oval,tile,wash,sphere,a}=studyPen(g,t);
  const chalk='#a2c6af',ink='#152434';
  wash('11333c 153e40 194a48 21534d 286456 337660 519166',0,72);
  for(let i=0;i<42;i++)box(noise(i)*128,noise(i*2)*68,4+noise(i+6)*13,1,'#baffd90f');
  for(let i=0;i<2;i++){
    const x=3+i*92,y=14+i*7;
    line(x,y+16,x+24,y+16,chalk);line(x,y+16,x,y-8,chalk);
    for(let j=0;j<24;j++)box(x+j,y+8+(i?sin(j*.42)*5:-j*(20-j)/5),1,1,chalk);
  }
  box(0,67,128,8,ink);box(0,67,128,2,'#d08548');box(0,69,128,3,'#754238');
  box(5,64,13,3,'#ffeaaf');box(114,65,9,2,'#ff9683');
  wash('efad6e d38851 9e553c',74);
  for(let i=0;i<44;i++)box(noise(i+16)*128,74+noise(i)*21,2+noise(i+51)*19,1,'#84403356');
  oval(64,85,54,6,'#622d32');
  tile(13,72,102,15,ink);tile(14,73,100,12,'#853d30');tile(14,72,100,9,'#c75e37');box(16,73,96,2,'#f7b553');
  for(const x of [25,101]){
    box(x,13,5,63,ink);box(x+1,15,3,60,'#619296');box(x+1,15,1,60,'#c0f1cd');
  }
  tile(23,11,85,7,ink);box(24,12,83,4,'#698b8f');box(26,12,79,1,'#edfbbd');
  const swing=sin(a*4+.84);
  for(let i=-2;i<=2;i++){
    const x=64+i*16,ang=i===-2?Math.min(0,swing)*.60:i===2?Math.max(0,swing)*.60:0;
    const u=x+round(40*sin(ang)),v=18+round(40*cos(ang));
    line(x-3,16,u,v,'#f7df9a');line(x+3,16,u,v,'#112936');
    box(x-4,14,9,5,ink);box(x-3,14,7,4,'#cd793f');box(x-3,15,7,1,'#ffe998');
    oval(x+round((u-x)*.62),74,7,2,'#73352e');
    sphere(u,v,8,'1e2439 426981 8fcad4 fffbe4');
    box(u-5,v+2,10,1,'#234759');box(u-3,v+5,6,1,'#f7aa54');line(u-5,v-2,u-2,v-5,'#ffffff');
  }
}


Object.assign(scenes,{
  shandong_jiafen,
  daily_physics_2,
  daily_math_chem,
  sine_diff_squares,
  solar_terms_poems,
  zhongkao_jiayou,
  reader_group,
  newyear_blessing_2023,
  ningbo_math_2023,
  newyear_art_1,
  reader_surveys,
  call_for_submissions,
  history_collection,
  geography_notes,
  crystal_problem_tips,
  hybridization_tips_1,
  addition_multiplication_principle,
  planetary_to_schrodinger_1,
  physics_olympiad_optics,
  high_school_confusion,
  about_semifinals,
  physics_olympiad_39_prelim,
  physics_olympiad_intro_1,
  about_handwriting,
  double_reduction_thoughts,
  classical_chinese_essay,
  wechat_mp_qa
});

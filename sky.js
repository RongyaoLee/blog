// Draw once per layout. Keep the upper sky transparent over the page gradient.
window.paintSky = (canvas, w, h, x, y, size) => {
  const c = canvas.getContext('2d');
  if (!c || !w || !h || size <= 0) return;
  c.save();
  c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  c.clearRect(0, 0, w, h);
  const foot = y + size, shore = foot - size * .126;
  let seed = 122401;
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const noise = () => rand() + rand() + rand() - 1.5;
  function mist(px, py, rx, ry, color) {
    c.save();
    c.translate(px, py);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function shape(color, ...points) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  function wash(top, bottom, ...colors) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  // A diagonal dust lane, broken into uneven knots.
  const lane = t => shore * (.73 - .62 * t - .105 * Math.sin(4 * t));
  for (let i = 0; i < 52; i++) {
    const t = rand();
    mist(t*w, lane(t) + noise()*h*.09, .11*w, .095*h, i%3 ? '#699ce609' : '#958bdd08');
  }
  for (let i = 0; i < 3200; i++) {
    const t = rand(), py = i < 1700 ? lane(t) + noise()*shore*.14 : rand()*shore;
    const r = .28 + rand() ** 5 * .97;
    c.globalAlpha = (.19 + rand()*.65) * Math.min(1, w/850);
    c.fillStyle = i%5 ? '#c6e2ff' : '#ffe8cb';
    c.fillRect(t*w, py, r, r);
  }
  c.globalAlpha = 1;
  for (const [a,b,r] of [[.08,.38,3],[.19,.19,4],[.26,.51,2],[.79,.27,3],[.935,.48,4],[.865,.115,2]]) {
    const u = a*w, v = b*shore;
    mist(u,v,r*3,r*3,'#93c9ff42');
    shape('#dceaffbd',u-r,v,u-.6,v-.55,u,v-r*1.5,u+.6,v-.55,u+r,v,u+.6,v+.55,u,v+r*1.5,u-.6,v+.55);
  }
  mist(x, shore, w*.94, size*.5, '#69a1b35e');

  // Midpoint displacement keeps the same ridgelines through resizes.
  function ridge(levels, rough, color, light) {
    let heights = levels;
    for (let j=0; j<5; j++) {
      const finer = [heights[0]];
      for (let i=1; i<heights.length; i++)
        finer.push((heights[i-1]+heights[i])*.5 + noise()*rough, heights[i]);
      heights = finer;
      rough *= .55;
    }
    const step = w/(heights.length-1);
    const line = heights.map(t => shore - size*t);
    shape(color, 0, shore+1, ...line.flatMap((v,i)=>[i*step,v]), w, shore+1);
    for (let i=0; i<line.length-1; i++) {
      const u = i*step, slope = line[i+1]-line[i];
      const d = Math.min(size*(.008+rand()*.04), (shore-line[i])*.35);
      if ((u<x ? slope : -slope)>0)
        shape(light, u,line[i],u+step,line[i+1],u+(u<x ? -1 : 1)*d*.45,line[i]+d);
    }
  }
  ridge([.15,.245,.18,.214,.138,.15,.09,.1,.124,.158,.14,.218,.188,.252,.175],
    .034, wash(shore-size*.26,shore,'#1d334b','#244259'), '#8eb0d429');
  ridge([.144,.122,.154,.09,.063,.033,.05,.08,.124,.11,.18],
    .019, wash(shore-size*.18,shore,'#14283e','#152f41'), '#98c8e210');
  mist(x,shore,w*.8,size*.12,'#8ebcc532');

  // Distant conifers and a few windows across the lake.
  for (let i=0; i<540; i++) {
    const u = w*rand(), r = size*(.007+rand()*.038)*(1+Math.abs(u-x)/w);
    shape('#0d2030',u-r*.22,shore+1,u,shore-r,u+r*.21,shore+1);
  }
  for (const t of [.125,.144,.16,.177,.198,.81,.835,.849,.861]) {
    const u = t*w, v = shore-size*(.004+rand()*.011);
    mist(u,v,7,5,'#ffc87054');
    c.fillStyle = '#ffda9cbf';
    c.fillRect(u,v,1.6,1.1);
  }
  c.fillStyle = wash(shore,h,'#1a3546','#0b1c2a','#040c17');
  c.fillRect(0,shore,w,h-shore);
  mist(x,foot,size*.65,size*.19,'#34737255');
  for (let i=0; i<1300; i++) {
    const p = rand()**1.6, u = rand()*w;
    c.fillStyle = i%3 ? '#86c8da16' : '#020d1938';
    c.fillRect(u,shore+p*(h-shore),(.002+rand()**3*.053)*size,.35+p*.72);
  }
  mist(x,foot+size*.04,size*.315,size*.165,'#e7b36432');
  for (let i=0; i<550; i++) {
    const p = rand()**1.65;
    const u = x + noise()*size*(.31-.17*p);
    const v = foot + p*size*.32;
    c.globalAlpha = (.12+.67*rand()**3)*(1-p)**2;
    c.fillStyle = ['#ffc978','#ffebaf','#ffa14b','#80ded3','#ff9872'][i%5];
    c.fillRect(u,v,.65+rand()**4*size*.033,.45+rand()*.86);
  }
  c.globalAlpha = 1;

  // Layered boughs with a broken line of snow facing the valley.
  function fir(u, base, height, near, side) {
    const ink = near ? '#06121f' : '#0a1c2a';
    const top = base-height;
    shape(ink,u,top,u-height*.024,base,u+height*.024,base);
    for (let j=0; j<16; j++) {
      const t = (j+1)/17;
      for (const dir of [-1,1]) {
        const reach = dir*height*(.018+.179*t**.77)*(.61+.47*rand());
        const a = top + height*(t-.065+noise()*.025);
        const d = height*(.055+.089*t)*(.69+.36*rand());
        shape(ink,u,a,u+reach*.55,a+d*.68,u+reach,a+d,
          u+reach*.71,a+d*.96,u+reach*.77,a+d*1.1,u+reach*.38,a+d,u,a+d*1.19);
        if (rand()<.72)
          shape(dir===side ? '#7395b049' : '#61809e26',
            u+reach*.18,a+d*.21,u+reach*.52,a+d*.51,u+reach,a+d,
            u+reach*.61,a+d*.79,u+reach*.36,a+d*.72);
      }
    }
  }
  for (const side of [1,-1]) {
    const edge = side===1 ? 0 : w;
    const span = Math.max(w*.113,Math.abs(x-edge)-size*.43);
    for (let row=0; row<2; row++) {
      const extent = span*(row ? .71 : 1);
      const base = shore + size*(row ? .112 : .046);
      const bank = t => base-size*.041*t+size*.005*Math.sin(t*9+side);
      const count = row ? 13 : 37;
      for (let i=0; i<count; i++) {
        const t = (i+rand()*.7)/count;
        const tall = size*(row ? .39 : .182)*(.34+.74*rand())*(1-.79*t);
        fir(edge+side*t*extent,bank(t),tall,!!row,side);
      }
      const line = [];
      for (let i=0; i<=65; i++) {
        const t = i/65;
        line.push(edge+side*t*extent,bank(t)-size*.009+noise()*1.7);
      }
      shape(row ? '#071423' : '#0b1e2d',...line,edge+side*extent*1.13,bank(1)+size*.012,edge,base+size*.03);
      shape(row ? '#25394c' : '#30485b',...line,edge+side*extent*1.1,bank(1)+size*.011,edge,base+size*.009);
    }
  }
  for (let i=0; i<580; i++) {
    const u=rand()*w, v=shore+rand()*(h-shore), r=.33+rand()**3*1.27;
    c.fillStyle = i%7 ? '#b4d4dd38' : '#ceebfb76';
    c.fillRect(u,v,r*1.3,r);
  }
  c.restore();
};

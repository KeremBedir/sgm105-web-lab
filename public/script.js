// The landscape is rendered once at the current display size, without animation.
const sky = document.querySelector('#landscape');

function paintSky() {
  const w = sky.clientWidth, h = sky.clientHeight;
  if (!w || !h) return;
  const density = Math.min(2, window.devicePixelRatio || 1, 3200 / w);
  sky.width = Math.round(w * density);
  sky.height = Math.round(h * density);
  const ctx = sky.getContext('2d');
  ctx.scale(density, density);
  const mobile = w <= 680;
  const x = w * (mobile ? .7 : .745);
  const y = h * (mobile ? .72 : .454);
  const r = mobile ? Math.min(w * .235, h * .14) : Math.min(w * .127, h * .211);
  let seed = 73;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const fill = (gradient, colors) => {
    colors.forEach(([p, c]) => gradient.addColorStop(p, c));
    ctx.fillStyle = gradient;
  };
  const glow = (cx, cy, radius, color) => {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    fill(grad, [[0,color],[1,color.slice(0,7)+'00']]);
    ctx.fillRect(cx-radius,cy-radius,2*radius,2*radius);
  };
  fill(ctx.createLinearGradient(0,0,0,h), [[0,'#07081a'],[.5,'#121039'],[1,'#1e1457']]);
  ctx.fillRect(0,0,w,h);
  glow(x,y+r*.6,r*4.2,'#6234eaba');
  glow(x+r*1.5,y+r*.65,r*2.7,'#426bff8c');
  glow(x,y,r*1.9,'#df6aff9c');
  for(let i=0;i<w*h/890;i++) {
    const sx = random()*w, sy = random()*h, size = random()**4*1.45+.48;
    ctx.fillStyle = 'rgba(218,228,255,'+(.15+random()*.67)+')';
    ctx.fillRect(sx,sy,size,size);
    if(size>1.86) {
      glow(sx,sy,8,'#a19dff92');
      ctx.fillRect(sx+.6,sy-3,.7,8);
      ctx.fillRect(sx-3,sy+.6,8,.7);
    }
  }
  // A luminous disc behind the ridges.
  glow(x,y,1.3*r,'#ffb1ffee');
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  fill(ctx.createLinearGradient(x,y-r,x,y+r), [[0,'#fff1fe'],[.32,'#e7c1ff'],[.75,'#af75fa'],[1,'#6948ff']]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  for(let i=0;i<r*2;i+=2.5){
    ctx.fillStyle='rgba(83,31,174,'+(.13*(i/r)**2)+')';
    ctx.fillRect(x-r,y-r+i,r*2,.4+i/r*.45);
  }
  ctx.restore();

  // Layered edges use the same deterministic noise on every resize.
  const noise = u => Math.sin(2.6*u+.5)*.39 + Math.cos(6.4*u)*.21 +
    Math.sin(12.2*u)*.095 + Math.cos(29*u)*.04 + Math.cos(80*u)*.012;
  for(let n=0;n<4;n++){
    const edge = new Path2D();
    edge.moveTo(0,h);
    for(let u=0;u<=w+2;u+=2){
      const t = (u-x)/r;
      const v = y+r*(.55+.28*n + .45*noise(t*.83+n*2)-.42*Math.abs(t+.35)+.016*Math.sin(t*141));
      edge.lineTo(u, v + Math.max(0,-t-1.28)*r*.69);
    }
    edge.lineTo(w,h);
    ctx.fillStyle=['#7952ce','#5239a9','#372782','#201957'][n];
    ctx.fill(edge);
  }
  // Draw the perspective mesh from back to front to hide occluded lines.
  const width = Math.min(w, h*2.6);
  const cols = Math.ceil(w/width*140), rows = 78;
  let prev;
  for(let j=0;j<=rows;j++){
    const z=j/rows;
    const points=[];
    const row=new Path2D();
    for(let i=0;i<=cols;i++){
      const u = i/cols, sx = u*w;
      const t = (sx-x)/r;
      const swell = .85*Math.exp(-((t+1.02-z*2.7)**2)/.95)
        + 1.33*Math.exp(-((t-1.92+z*1.4)**2)/.98)
        + .19*Math.sin(t*3.9+z*5.6)+.11*Math.sin(t*6.3-z*3.1);
      const sy = y + r*(1.62 - swell*(1-z*.45)) + z**1.5*(h-y+r*.35);
      points.push([sx,sy]);
      row.lineTo(sx,sy);
    }
    const ground = new Path2D(row);
    ground.lineTo(w,h+5);
    ground.lineTo(0,h+5);
    ctx.fillStyle = '#0c0b2a';
    ctx.fill(ground);
    const color = ctx.createLinearGradient(0,0,w,0);
    color.addColorStop(0,'#323481');
    color.addColorStop(.48,'#5256fc');
    color.addColorStop(.64,'#72bdff');
    color.addColorStop(.78,'#9062ff');
    color.addColorStop(.92,'#d675ff');
    color.addColorStop(1,'#7440ee');
    ctx.strokeStyle = color;
    ctx.globalAlpha = .9-z*.68;
    ctx.lineWidth=.8;
    ctx.stroke(row);
    if(prev) {
      ctx.globalAlpha=.4-z*.28;
      ctx.beginPath();
      for(let i=0;i<=cols;i+=2) {
        ctx.moveTo(...prev[i]);
        ctx.lineTo(...points[i]);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    prev=points;
  }
  glow(x-r*.94,y+r*.89,r*1.6,'#4a68ff40');
  glow(x+r*1.55,y+r*.88,r*1.6,'#ad38ff4a');
  if(mobile){
    fill(ctx.createLinearGradient(0,0,0,h),[[0,'#08091ae0'],[.46,'#08091ab0'],[.7,'#08091a00']]);
  } else {
    fill(ctx.createLinearGradient(0,0,w,0),[[0,'#08091af7'],[.25,'#08091aef'],[.44,'#08091aab'],[.64,'#08091a00']]);
  }
  ctx.fillRect(0,0,w,h);
}
paintSky();
let frame;
new ResizeObserver(() => {
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(paintSky);
}).observe(sky);

const marks = [
  'M24 4 Q33 10 41 11 L41 22 Q41 36 24 44 Q7 36 7 22 L7 11 Q16 10 24 4 Z M16 24 L22 30 L33 18',
  'M9 6 H39 Q44 6 44 11 V37 Q44 42 39 42 H9 Q4 42 4 37 V11 Q4 6 9 6 Z M4 16 H44 M11 11 H12 M17 11 H18 M19 23 L13 29 L19 35 M29 23 L35 29 L29 35',
  'M15 28 C-1 8 25 -3 35 9 Q45 17 33 30 L31 34 H17 Z M18 39 H30 M21 44 H27 M24 33 V24 L19 19 M24 24 L29 19',
  'M30 15 A7 7 0 1 1 16 15 A7 7 0 1 1 30 15 M9 40 V37 C9 22 37 22 37 37 V40 Z M35 10 A7 7 0 0 1 35 23 M37 28 Q45 29 45 39 M11 10 A7 7 0 0 0 11 23 M9 28 Q2 29 2 39'
];
document.querySelectorAll('article canvas').forEach((icon,i) => {
  const pen=icon.getContext('2d');
  pen.scale(2,2);
  pen.lineWidth=2.4;
  pen.lineJoin=pen.lineCap='round';
  pen.strokeStyle=['#85dafa','#b99bff','#b99bff','#85dafa'][i];
  pen.stroke(new Path2D(marks[i]));
});

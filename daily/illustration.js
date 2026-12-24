import {jlCrownAt} from './markers.js?v=285';
import {hatInk} from './faces.js?v=285';
import {School} from './creatures.js?v=285';
import {jars} from './tentacles.js?v=285';
import {doorPoint} from './rules.js?v=285';
import {fmtTime,longDate} from './model.js?v=285';
import {resultPostcard} from './postcard.js?v=285';
import {titleFor} from './titles.js?v=285';
import {hand,BEAT} from './hand.js?v=285';
const ink='#2b203e',tau=Math.PI*2;
// Match the resting outline at the midpoint of the board critter size range.
const boardInk=hatInk*.95*.86;
const lidColors=['#524b8b', '#3f63d8', '#8a3fd0', '#e02947', '#ff7412'];
const cvNumbers=[null,
  'M-5.2 -5.2 L.8 -9 V9 M-4.7 9 H6.3',
  'M-6.3 -5.3 C-4 -11.5 6.45 -10.2 6.25 -4.3 C6.1 .65 -3.75 3.55 -6.35 9 H6.65',
  'M-6.2 -6.85 C-2 -11 5.9 -9.6 5.9 -4.85 Q5.9 -.5 -1.3 -.5 C8.75 -.5 8.1 9.3 -.55 9.3 Q-4.35 9.3 -6.65 6.8',
  'M-2.85 -9 L-8 2.75 H8 M4.1 -5.8 V9'
].map(d=>d&&new Path2D(d));
// Trace the same rounded strokes as the jar numerals, including the open 4.
const tapGlyphs=[];
function drawTapCount(x,n,color,outline,age,scale){
  const k=Math.min(1,age*4.5)-1;
  const size=scale*Math.min(1.12,1+3.4*k*k*k+2.4*k*k);
  if(size<.01)return;
  let glyph=tapGlyphs[n];
  if(!glyph){
    glyph=new Path2D('M-16 0H-4 M-10 -6V6');
    glyph.addPath(cvNumbers[n],{e:9,f:0});
    tapGlyphs[n]=glyph
  }
  x.scale(size,size);
  x.globalAlpha*=Math.min(1,(1-age)/.38);
  x.lineCap=x.lineJoin='round';
  x.strokeStyle=outline;x.lineWidth=10+2*boardInk;x.stroke(glyph);
  x.strokeStyle='#ffffff';x.lineWidth=10;x.stroke(glyph);
  x.strokeStyle=color;x.lineWidth=4.9;x.stroke(glyph)
}
function tapLift(age,nearJar){
  const u=Math.min(1,age*1.6);
  return 45+(nearJar?9:21)*u*u*(3-2*u)
}
const image=url=>new Promise((resolve,reject)=>{
  const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error(url));im.src='img/'+url;
});
export async function json(url){
  const response=await fetch(url);
  if(!response.ok)throw new Error('Could not load '+url);
  return response.json();
}
let details,pieces,art,icons,logos,skin,tiles,spoiled;
function stamp(x,name){
  const part=skin.parts[name];if(!part)return;
  const [i,a,b]=part,[u,v,w,h]=skin.rects[i],q=skin.scale;
  x.drawImage(tiles,u,v,w,h,a/q,b/q,w/q,h/q)
}
export const dark=()=>document.documentElement.dataset.theme==='dark';
export async function loadArt(){
  [details,art,icons,pieces,skin,tiles,spoiled,...logos]=await Promise.all([
    image('details.webp?v=285'),json('img/atlas.json?v=285'),json('img/icons.json?v=285'),image('pieces.webp?v=285'),json('img/cast.json?v=285'),image('cast.webp?v=285'),image('jar-bad.webp?v=285'),image('logo.png'),image('logo-night.png')
  ]);
  skin.draw=stamp;skin.spoiled=spoiled;
}
export function icon(name) {
  return '<svg focusable="false" aria-hidden="true" viewBox="0 0 24 24" class="icon">'+icons[name]+'</svg>';
}
export function decorate(root){
  for(const el of root.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)+(el.dataset.label?'<span>'+el.dataset.label+'</span>':'');
}
export function rounded(x,u,v,w,h,r,fill,line,width=1) {
  x.beginPath();x.roundRect(u,v,w,h,r);
  if(fill){x.fillStyle=fill;x.fill()}
  if(line){x.lineWidth=width;x.strokeStyle=line;x.stroke()}
}
function oval(x,cx,cy,w,h,fill,stroke,width=1){
  x.beginPath();x.ellipse(cx,cy,w,h,0,0,tau);
  if(fill){x.fillStyle=fill;x.fill()}
  if(stroke){x.lineWidth=width;x.strokeStyle=stroke;x.stroke()}
}
export function sprite(x,name,cx,cy,size,theta=0){
  const [u,top,n]=art.atlas[name],v=top+(dark()?art.night:0);size=size||n;
  x.save();x.translate(cx,cy);if(theta)x.rotate(theta);
  x.drawImage(pieces,u,v,176,176,-size/2,-size/2,size,size);
  x.restore();
}
export function pieceCanvas(name,size=42){
  const c=document.createElement('canvas');c.width=c.height=160;c.className='spr';
  c.style.width=size+'px';c.setAttribute('aria-hidden','true');sprite(c.getContext('2d'),name,80,80,160);return c;
}
// Frame dimensions are in hundredths of a tile. Size the bevel and ink
// from the displayed tile size, independently of the canvas resolution.
function tray(x,B,p,kind,flip,k){
  let path;
  if(!B.rim||!B.mask.includes('0')&&B.w===5){
    const r=Math.round(100*Math.min(41.8,Math.max(16,25/k)))/100;
    path=new Path2D();path.roundRect(-38,-38,B.w*100+76,B.h*100+76,r)
  }else path=new Path2D(B.rim);
  if(flip){
    const rotated=new Path2D();
    rotated.addPath(path,new DOMMatrix([0,1,1,0,0,0]));path=rotated
  }
  const u=Math.max(.66,Math.min(1.48,.952/k)),drop=3.3*u;
  x.save();x.lineJoin='round';
  x.save();x.shadowColor='rgba(13,15,36,.36)';
  x.shadowBlur=x.shadowOffsetY=4*u*x.getTransform().a;
  x.fillStyle=p.tray;x.fill(path,'evenodd');x.restore();
  // Cover the inner border on the dropped silhouette with the side colour.
  x.lineWidth=2*Math.min(boardInk,1.85*u);x.strokeStyle='#20152d';
  x.save();x.translate(0,drop);x.stroke(path);x.fillStyle=p.side;x.fill(path,'evenodd');x.restore();
  x.stroke(path);
  x.save();x.translate(0,drop);x.fillStyle=p.side;x.fill(path,'evenodd');x.restore();
  x.fillStyle=p.tray;x.fill(path,'evenodd');
  x.clip(path,'evenodd');x.lineWidth=5.7*u;x.strokeStyle=p.band;x.stroke(path);
  if(kind){
    const weight=Math.min(.78,Math.max(.43,.395/k));
    function band(width,c,dashes=[],phase=0){
      x.lineWidth=width*weight;x.strokeStyle=c;
      x.setLineDash(dashes);x.lineDashOffset=phase;x.stroke(path)
    }
    x.lineCap='butt';
    band(22+Math.min(4,2*boardInk/weight),'#281b35');
    if(kind==='party'){
      // Round caps seal the corners. The second pass squares the joins.
      const colors=['#ff6f9f','#ffcf3f','#4fb4ff','#4fd79a','#a884ff'];
      for(const cap of ['round','butt']){
        x.lineCap=cap;
        colors.forEach((c,i)=>band(22,c,[26,104],-26*i))
      }
    }else if(kind==='bonus'){
      band(22,'#ff5f92');band(22,'#fff2db',[22,22]);
      band(4,'#ffd6e4',[22,22]);band(4,'#fff2db',[22,22],22)
    }
  }
  x.restore()
}
// One round dot on every corner, in the board's own color, jars included.
function pin(x,cx,cy,p){
  oval(x,cx,cy+1.05,5.65,5.65,p.pinShade);oval(x,cx,cy,5.1,5.1,p.pin)
}
function detail(x,column,night,u,v){
  x.drawImage(details,column*384,Number(night)*384,384,384,u-48,v-48,96,96)
}
// A spark of four points, in ink.
function spark(x,cx,cy,r,color,line,turn=0,stretch=1){
  x.save();x.translate(cx,cy);x.rotate(turn);x.lineJoin='round';
  const shape=r=>{
    x.beginPath();
    for(let k=0;k<4;k++){
      const at=n=>{const q=n*Math.PI/2,R=n%2?r:r*stretch;return [Math.cos(q)*R,Math.sin(q)*R]};
      x[k?'lineTo':'moveTo'](...at(k));x.quadraticCurveTo(0,0,...at(k+1))
    }
    x.closePath()
  };
  shape(r*1.25);x.strokeStyle=x.fillStyle=line;x.lineWidth=4.6;x.stroke();x.fill();
  shape(r*1.25);x.strokeStyle=x.fillStyle=color;x.lineWidth=1.6;x.stroke();x.fill();
  shape(r*.8);x.fillStyle='#ffffff';x.fill();x.restore()
}
const mix=(a,b,t)=>'rgb('+[1,3,5].map(i=>{const u=parseInt(a.slice(i,i+2),16);return Math.round(u+(parseInt(b.slice(i,i+2),16)-u)*t)})+')';
const lighter=(c,t)=>'rgb('+[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16);return Math.round(v+(255-v)*t)})+')';
// The light runs along its way as the way changes: beam holds how far it has come. points[1..turns] are the squares it bounces in.
function drawLight(x,beam,{points,turns,color,bad,open},time,now){
  const line=dark()?'#130a1d':'#2a1636',c=bad?'#ff4468':color,pts=[points[0]],legs=[];
  for(let i=1;i<points.length;i++)legs.push(Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  let left=beam.len;
  for(let i=0;i<legs.length&&left>0;i++){
    const u=Math.min(1,left/legs[i]),[a,b]=points[i],[d,e]=points[i+1];
    pts.push([a+(d-a)*u,b+(e-b)*u]);left-=legs[i]
  }
  if(pts.length<2)return;
  const way=new Path2D();way.moveTo(...pts[0]);for(const p of pts.slice(1))way.lineTo(...p);
  x.save();x.lineJoin=x.lineCap='round';
  const pass=(w,fill,alpha=1)=>{x.globalAlpha=alpha;x.lineWidth=w;x.strokeStyle=fill;x.stroke(way);x.globalAlpha=1};
  pass(22,c,.2);pass(6.8+2*boardInk,line);pass(6.8,c);pass(3,lighter(c,.62));
  if(time){x.setLineDash([7,17]);x.lineDashOffset=-(time*.075)%24;pass(3,'#ffffff');x.setLineDash([])}
  let d=0;
  turns.forEach((v,k)=>{
    d+=legs[k];if(beam.len<d-1)return;
    const [a,b]=points[k+1],u=v===1?[Math.SQRT1_2,Math.SQRT1_2]:[Math.SQRT1_2,-Math.SQRT1_2];
    const age=Math.min(1,(beam.len-d)/90),r=(6.3+(time?(Math.floor(now/170+k)%2)*1.1:0))*(1+(time?.9*Math.sin(Math.PI*age):0));
    x.strokeStyle='#ffffff';x.lineWidth=4.2;
    x.beginPath();x.moveTo(a-u[0]*10,b-u[1]*10);x.lineTo(a+u[0]*10,b+u[1]*10);x.stroke();
    spark(x,a,b,r,c,line,Math.atan2(u[1],u[0]),1.75)
  });
  const [ex,ey]=points.at(-1);
  if(beam.full&&open){
    const p=time?1+.12*(Math.floor(now/220)%2):1;
    x.globalAlpha=.25;oval(x,ex,ey,19*p,19*p,c);x.globalAlpha=1;
    oval(x,ex,ey,9*p+boardInk,9*p+boardInk,line);oval(x,ex,ey,9*p,9*p,c);oval(x,ex-1,ey-1.4,4.4,4.4,'#fffbe0')
  }
  if(beam.full&&bad)for(const [w,fill] of [[8,line],[4,'#ffffff']]){
    x.strokeStyle=fill;x.lineWidth=w;x.beginPath();
    x.moveTo(ex-6,ey-6);x.lineTo(ex+6,ey+6);x.moveTo(ex+6,ey-6);x.lineTo(ex-6,ey+6);x.stroke()
  }
  x.restore()
}

export class Drawing {
  constructor(board,canvas,kind){
    this.b=board;this.canvas=canvas;this.kind=kind;this.school=new School(this,skin);
    this.tick=0;this.selected=null;this.hint=null;this.hintAt=0;this.fills=[];
    this.glow=null;
    this.beams=[];this.beats=new Map();
    this.motion=matchMedia('(prefers-reduced-motion: reduce)');
    this.flip=false;this.gutter=43;this.cap=kind?28:0;
  }
  get width(){return (this.flip?this.b.h:this.b.w)*100+86}
  get height(){return (this.flip?this.b.w:this.b.h)*100+86+this.cap}
  point(p){
    const u=p%this.b.stride*100,v=Math.floor(p/this.b.stride)*100;
    return this.flip?[v,u]:[u,v]
  }
  center(c){
    const u=(c%this.b.w+.5)*100,v=(Math.floor(c/this.b.w)+.5)*100;
    return this.flip?[v,u]:[u,v]
  }
  door(d,offset=.2){const [x,y]=doorPoint(this.b,d,offset);return this.flip?[y*100,x*100]:[x*100,y*100]}
  resize(flip){
    if(this.flip!==flip)this.beams=[];
    this.flip=flip;
    // Leave room for the lower lip, shadow, and badge without moving the
    // board or changing the coordinates of the separate input surface.
    const frame=this.canvas.parentElement,extra=12;
    const width=parseFloat(frame.style.width)||frame.clientWidth||this.width;
    const k=this.tileScale=width/this.width;
    const ratio=Math.min(2,devicePixelRatio||1);
    this.scale=k*ratio;
    this.pad=extra*ratio;
    const size='calc(100% + '+2*extra+'px)';
    Object.assign(this.canvas.style,{width:size,height:this.practice?'auto':size,
      margin:-extra+'px',pointerEvents:'none'});
    this.canvas.width=Math.round(this.width*this.scale+2*this.pad);
    this.canvas.height=Math.round(this.height*this.scale+2*this.pad);
    this.base=document.createElement('canvas');
    this.base.width=this.canvas.width;this.base.height=this.canvas.height;
    this.floor();this.draw();
  }
  context(canvas){
    const x=canvas.getContext('2d'),offset=this.pad+this.scale*this.gutter;
    x.setTransform(this.scale,0,0,this.scale,offset,offset+this.scale*this.cap);
    x.lineCap=x.lineJoin='round';return x;
  }
  floor(){
    const x=this.context(this.base),B=this.b,night=dark();
    const p=this.p=art.palette[B.palette][+night];
    tray(x,B,p,this.kind,this.flip,this.tileScale);
    for(const c of B.cells){
      const [a,b]=this.center(c),u=a-50,v=b-50,i=(c%B.w+Math.floor(c/B.w))&1;
      rounded(x,u+1.6,v+1.6,96.8,96.8,16,p.seam);
      rounded(x,u+3,v+3,94,94,14.6,p.lip[i]);
      rounded(x,u+3,v+3,94,90.9,14.6,p.glint[i]);
      rounded(x,u+3,v+5.1,94,88.8,14.6,p.cell[i])
    }
    for(const j of B.points)pin(x,...this.point(j),p);
    if(this.kind){
      const top=Math.min(...B.cells.map(c=>this.center(c)[1]));
      const busy=new Set(B.flies.flat().filter(d=>this.door(d)[1]<top-50).map(d=>d>>2));
      const score=c=>Math.abs(this.center(c)[0]-(this.width/2-this.gutter))+(busy.has(c)?5000:0);
      const best=B.cells.filter(c=>this.center(c)[1]===top).sort((a,b)=>score(a)-score(b))[0];
      if(best!=null)detail(x,this.kind==='party'?0:1,night,this.center(best)[0],top-90)
    }
  }
  set(run,animate=true){
    // Keep the position and its connected groups together through pointer events.
    const was=this.run?.view,now=performance.now(),lively=animate&&!this.quiet;
    this.run={state:run.state,view:run.view};
    if(lively&&was&&!run.view.won){
      run.view.hearts.forEach((h,i)=>{if(h==='done'&&was.hearts[i]!=='done')for(const p of this.b.hearts[i])this.beats.set(p,now)});
      run.view.clouds.forEach((c,i)=>{if(c==='done'&&was.clouds[i]!=='done')this.beats.set(this.b.clouds[i],now)});
      run.view.tags.forEach((t,i)=>{if(t.state==='done'&&was.tags[i].state!=='done')this.beats.set(this.b.tags[i][0],now)})
    }
    // On a win the last arm grows and the light reaches its flower. Then they hop.
    this.pace=2.4;this.school.hold=lively&&run.view.won&&this.b.flies.length?this.arrive(now):0;
    this.school.update(run.state,run.view,now,lively,()=>run.order());
    this.draw(now)
  }
  get quiet(){return this.motion.matches}
  showFill(jar){
    if(this.quiet)return;
    const color=lidColors[jar.count];
    this.fills.push({pin:jar.p,n:jar.fill.length,color,start:performance.now()+60})
  }
  // A jar that isn't ready gives a little shake, as in the game.
  refuse(p){
    if(this.quiet)return;
    const now=performance.now();
    this.school.refused=[p,now];this.beats.set('refused',now);this.draw(now)
  }
  beat(p,now){
    const age=now-(this.beats.get(p)??-1e9);
    return this.quiet||age>=700?1:1+.28*Math.sin(age/700*Math.PI)*(1-age/900)
  }
  arrive(now){
    const left=Math.max(0,...this.b.flies.map((_,i)=>{const {beam,total}=this.light(i,now);return total-beam.len}))/2.4;
    if(left>520)this.pace=2.4*left/520;
    return Math.max(240,Math.min(520,left))-120
  }
  // The way of one light: from the lamp, square by square, to its flower, off the board or on to the next open square.
  light(i,now){
    const [d,end]=this.b.flies[i],f=this.run.view.flies[i],V=this.run.state.values;
    const points=[this.door(d)],turns=f.route.map(c=>V[c]);points[0][1]+=9;
    for(const c of f.route)points.push(this.center(c));
    if(f.lit){const e=this.door(end);e[1]-=2;points.push(e)}
    else if(f.exit!=null&&f.exit>=0)points.push(this.door(f.exit,0),this.door(f.exit));
    else if(f.next!=null)points.push(this.center(f.next));
    if(points.length>1){const [a,b]=points;if(Math.abs(a[0]-b[0])>Math.abs(a[1]-b[1]))a[1]=b[1];else a[0]=b[0]}
    const legs=points.slice(1).map((p,k)=>Math.hypot(p[0]-points[k][0],p[1]-points[k][1])),total=legs.reduce((a,b)=>a+b,0);
    const key=f.route.map(c=>c+':'+V[c]).join()+f.exit+f.next;
    const beam=this.beams[i]??={key,len:0,was:points,at:now,lit:0};
    if(beam.key!==key){
      // It keeps the part of its way that is still the same.
      let same=0;
      for(let k=1;k<Math.min(beam.was.length,points.length);k++){
        if(Math.hypot(beam.was[k][0]-points[k][0],beam.was[k][1]-points[k][1])>9)break;
        same+=legs[k-1]
      }
      beam.len=Math.min(beam.len,same);beam.key=key;beam.was=points
    }
    const dt=Math.max(0,Math.min(40,now-beam.at));beam.at=now;
    beam.len=this.quiet?total:Math.min(total,beam.len+dt*(this.pace||2.4));
    beam.full=beam.len>=total-1;
    if(!beam.full||!f.lit)beam.lit=0;else if(!beam.lit)beam.lit=now;
    // The whole light goes up and down in its square shape, with its octopi, its firefly and its flower.
    const up=this.quiet?0:this.school.lift(i,now);
    return {beam,points:up?points.map(([a,b])=>[a,b-up]):points,turns,total,up,bad:f.bad,open:f.next!=null}
  }
  drawFills(x,now){
    if(!this.fills.length)return false;
    this.fills=this.fills.filter(f=>!this.quiet&&now-f.start<900);
    for(const {pin,n,color,start} of this.fills){
      const age=(now-start)/900;if(age<=0)continue;
      const [a,b]=this.point(pin),dir=b===0?1:-1;
      const next=pin+dir*(this.flip?1:this.b.stride);
      const nearJar=this.b.jars.some(j=>j.p===next);
      x.save();
      x.translate(Math.max(16,Math.min(a,this.width-102)),b+dir*tapLift(age,nearJar));
      drawTapCount(x,n,color,ink,age,1);
      x.restore()
    }
    return this.fills.length>0
  }
  // Thin rings around what a hint talks about, and four gold dots across the empty square to fill. Never a dot on an octopus.
  drawHint(x,H,since){
    const breath=Math.sin(Math.PI*Math.max(0,Math.min(1,(since-180)/1380)))*3;
    const ring=([a,b],r,color)=>{
      x.beginPath();x.arc(a,b,r+breath,0,tau);
      if(!dark()){x.strokeStyle='#50395499';x.lineWidth=5.1;x.stroke()}
      x.strokeStyle=color;x.lineWidth=3.1;x.stroke()
    };
    const color=H.wrong?'#ff6f87':'#ffd251';
    for(const q of H.rings||[])ring(this.point(q),this.b.holes.flat().includes(q)?41:36,color);
    for(const d of H.doors||[])ring(this.door(d),30,color);
    if(H.pin!=null||this.run.state.values[H.c])return;
    const [a,b]=this.center(H.c),line=dark()?'#130a1d':'#2a1636';
    for(let i=0;i<4;i++){
      const f=29*(i-1.5)/1.5,u=a+(H.v===1?f:-f),v=b+f;
      oval(x,u,v,6+boardInk,6+boardInk,line);oval(x,u,v,6,6,'#ffcf3f');oval(x,u-1.8,v-1.9,2.1,2.1,'rgba(255,255,255,.75)')
    }
  }
  // The square to tap in the first lesson: the tile itself turns gold and back, as in the game.
  show(q){this.glow=q&&{...q,at:performance.now(),bump:-1e9};this.draw()}
  wiggle(){if(this.glow){this.glow.bump=performance.now();this.draw()}}
  drawGlow(x,now){
    const {c,jar,at,bump}=this.glow,p=this.p,night=dark(),B=this.b;
    const phase=this.quiet?.82:.5+.5*Math.cos((now-at)*Math.PI*2/BEAT),b=(now-bump)/440,on=b>=0&&b<1;
    const [a,d]=this.center(c),i=(c%B.w+Math.floor(c/B.w))&1,t=on?1:night?.34+.66*phase:.38+.62*phase;
    x.save();x.translate(a,d);
    if(on&&!this.quiet){const s=1+.05*Math.sin(b*Math.PI);x.rotate(.1*Math.sin(b*Math.PI*5)*(1-b));x.scale(s,s)}
    rounded(x,-48.4,-48.4,96.8,96.8,16,mix(p.seam,'#b47b41',t));
    rounded(x,-47,-47,94,94,14.6,mix(p.lip[i],'#efa742',t));
    rounded(x,-47,-47,94,90.9,14.6,mix(p.glint[i],'#fffad2',t));
    rounded(x,-47,-44.9,94,88.8,14.6,mix(p.cell[i],night?'#ffd259':'#ffe47a',t));
    x.restore();
    if(jar!=null){
      const [u,v]=this.point(jar);
      oval(x,u,v,33+1.1*phase,33+1.1*phase,'#ff728938','#8b2948',5.4);oval(x,u,v,33+1.1*phase,33+1.1*phase,null,'#ff7289',3.2)
    }
  }
  // One face per connected critter. Splits create a new face in place.
  destroy(){cancelAnimationFrame(this.tick);this.tick=0;this.run=null}
  draw(now=performance.now()){
    if(!this.run||!this.base)return;
    if(this.practice&&!this.canvas.isConnected){this.destroy();return}
    cancelAnimationFrame(this.tick);
    const t=this.quiet?0:now,B=this.b,r=this.run.view,x=this.canvas.getContext('2d');
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.canvas.width,this.canvas.height);x.drawImage(this.base,0,0);
    this.context(this.canvas);
    const selected=this.selected,H=this.hint,p=this.p,night=dark();
    // A square under the finger, or the lighter tint under a mouse.
    const touch=c=>{
      const [u,v]=this.center(c);
      if(selected.hover)rounded(x,u-44,v-42.5,88,86,15,night?'#ffffff19':'#ffbd4024',night?'#fff8e752':p.seam+'72',1.9);
      else rounded(x,u-45,v-45,90,90,16,p.press,night?'#ffffff77':'#fff9ee',boardInk)
    };
    const glow=!H&&this.glow;if(glow)this.drawGlow(x,now);
    if(!H&&selected?.c!=null)touch(selected.c);
    if(!H&&selected?.pin!=null)for(const [c] of r.jars.find(j=>j.p===selected.pin)?.fill||[])touch(c);
    // A hint tints its squares: gold to fill, rose for one to turn.
    const since=t?now-this.hintAt:1e5;
    (H?.squares||[]).forEach((c,i)=>{
      const [u,v]=this.center(c),q=Math.max(0,Math.min(1,(since-i*55)/260));
      // Pale squares by day need far more color than dark ones by night.
      x.globalAlpha=(H.wrong?(night?.4:.42):H.pin!=null?(night?.28:.5):(night?.42:.58))*q;rounded(x,u-47.5,v-47.5,95,95,17,H.wrong?'#ff6f87':'#ffd251');
      // One to turn also gets a line, so the color isn’t the only sign.
      if(H.wrong){x.globalAlpha=.86*q;rounded(x,u-45.6,v-45.6,91.2,91.2,15.4,null,night?'#ffdce3':'#2a1636',3.4)}
      x.globalAlpha=1
    });
    B.holes.forEach((pair,i)=>{
      // Once an octopus reaches one end, both ends get a ring in its color: it is the same octopus over there.
      const o=pair.map(q=>r.at[q].arms.map(c=>this.school.owners[c]).find(Boolean)).find(Boolean),tone=o&&skin.tones[o.shade][0];
      for(const q of pair){
        const [a,b]=this.point(q);detail(x,i+2,night,a,b);
        if(tone)oval(x,a,b,21.1125,18.8625,null,tone,4.9125)
      }
    });
    const moving=this.school.paint(x,now,this.quiet,night);
    // Beams run between cell centers, reflecting at each occupied square.
    let growing=false;
    const lights=B.flies.map((_,i)=>this.light(i,now));
    lights.forEach((l,i)=>{drawLight(x,l.beam,{...l,color:['#ffb52e','#35c3e8'][i]},t,now);if(!l.beam.full)growing=true});
    if(!this.quiet&&this.run.view.won&&now-this.school.win<this.school.finale+80)growing=true;
    if(H)this.drawHint(x,H,since);
    jars(x,this.school,night,now,this.quiet);
    B.flies.forEach(([d,end],i)=>{
      const {beam,up}=lights[i],[c,e0]=this.door(end),e=e0-up,age=beam.lit?now-beam.lit:0;
      if(beam.lit){
        const u=t?Math.min(1,age/420)-1:0,pop=1+3.2*u*u*u+2.2*u*u;if(age<420)growing=true;
        sprite(x,'lit'+i,c,e,78*(.45+.55*pop),t?.06*Math.sin(t/625+i*2):0);
        if(t)for(let k=0;k<3;k++){
          const f=(Math.floor(now/240)+k*2)%6;if(f>2)continue;
          const a=k*2.1+i,R=(23+f*2.4)*.9;
          spark(x,c+Math.cos(a)*R,e-1.1+Math.sin(a)*R,[2.2,3.6,2][f]*.9,'#ffe27a',night?'#130a1d':'#2a1636')
        }
      }else sprite(x,'bud'+i,c,e,76,t?.05*Math.sin(t/625+i*2):0);
      const [a,b]=this.door(d);
      const flap=t&&(t+i*900)%3300<138?8:Math.round(3.5+3.5*Math.sin(t*.016+i));
      x.save();x.translate(a,b-up+(t?Math.sin(t/350+i)*1.7:0));stamp(x,'bee'+i+'-'+flap);x.restore()
    });
    B.hearts.forEach((pair,i)=>{for(const q of pair)sprite(x,'heart'+i+r.hearts[i],...this.point(q),58*.9*this.beat(q,now))});
    B.clouds.forEach((q,i)=>{
      // (a cross cloud is drawn a little high in its picture, to leave room for its bolt)
      const [a,b]=this.point(q),bad=r.clouds[i]==='bad';sprite(x,'cloud'+r.clouds[i],a,b+(bad?2.4*.9:0),72*.9*this.beat(q,now))
    });
    B.tags.forEach(([q,n],i)=>{
      const tag=r.tags[i],k=.9*this.beat(q,now);
      x.save();x.translate(...this.point(q));x.scale(k,k);sprite(x,'tag'+n+tag.state,0,0,62);
      // One small box for each square its octopus fills.
      const g=n>6?1.1:1.6,w=(30-g*(n-1))/n;
      for(let j=0;j<Math.min(tag.have,n);j++)rounded(x,-15+j*(w+g),15.2,w,4,1.3,'#ffffff');
      x.restore()
    });
    const filling=this.drawFills(x,now);
    if(glow?.hand)hand(x,this.center(glow.c),this.quiet?-1:now-glow.at);
    const beating=t&&[...this.beats.values()].some(at=>now-at<700),asking=H&&since<1600||glow;
    if(t&&(moving||filling||growing||beating||this.school.cast.length||B.flies.length||asking)&&!this.paused){
      const interval=moving||filling||growing||beating||asking?0:now-this.school.last<3200?35:65;
      const frame=next=>{if(next-now>=interval)this.draw(next);else this.tick=requestAnimationFrame(frame)};
      this.tick=requestAnimationFrame(frame)
    }
  }
}

export function resultInfo(key,record,replay=false){
  return {name:titleFor(key.number,key.weekly),date:longDate(key),gold:record.gold,score:record.gold?'Crown earned':'Solved',
    party:key.d===0,weekly:key.weekly,number:key.number,time:fmtTime(record.time),night:dark(),replay}
}
export async function card(key,record,again=false){
  const data=resultInfo(key,record,again),m=data.weekly?2:data.party?1:0;
  const [ollie]=await Promise.all([image('hero'+ +data.night+m+ +data.gold+'.webp?v=285'),document.fonts.ready]);
  return resultPostcard(data,logos[+data.night],x=>{
    x.drawImage(ollie,100,0,260,228);
    return {hold:data.weekly}
  },'"M PLUS Rounded 1c",sans-serif',jlCrownAt)
}

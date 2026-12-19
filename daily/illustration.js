import {jlCrownAt} from './markers.js?v=221';
import {hatInk} from './faces.js?v=221';
import {School} from './creatures.js?v=221';
import {hintArm,jars} from './tentacles.js?v=221';
import {doorPoint} from './rules.js?v=227';
import {fmtTime,longDate} from './model.js?v=227';
import {resultPostcard} from './postcard.js?v=227';
import {titleFor} from './titles.js?v=227';
const ink='#2b203e',sun='#ffcc54',cream='#fff4df',tau=Math.PI*2;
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
let details,pieces,art,icons,logos,skin,tiles;
function stamp(x,name){
  const part=skin.parts[name];if(!part)return;
  const [i,a,b]=part,[u,v,w,h]=skin.rects[i],q=skin.scale;
  x.drawImage(tiles,u,v,w,h,a/q,b/q,w/q,h/q)
}
export const dark=()=>document.documentElement.dataset.theme==='dark';
export async function loadArt(){
  [details,art,icons,pieces,skin,tiles,...logos]=await Promise.all([
    image('details.png?v=187'),json('img/atlas.json'),json('img/icons.json'),image('pieces.png?v=186'),json('img/cast.json?v=186'),image('cast.webp?v=186'),image('logo.png'),image('logo-night.png')
  ]);
  skin.draw=stamp;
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
  const [u,v,n]=art.atlas[name];size=size||n;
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
  if(!B.mask.includes('0')&&B.w===5){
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
function pin(x,cx,cy,diamond,night){
  const c=night?(diamond?'#84c6ff':'#ff9597'):(diamond?'#80bcf7':'#fc8992');
  const edge=night?'#24203b':'#2e253e';
  const shade=[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.72+parseInt(edge.slice(i,i+2),16)*.28));
  function dot(r,fill){
    if(diamond)rounded(x,-r*.84,-r*.84,r*1.68,r*1.68,r*.33,fill);
    else oval(x,0,0,r,r,fill)
  }
  x.save();x.translate(cx,cy+1.7);if(diamond)x.rotate(Math.PI/4);
  dot(8.4,night?'#15143365':'#482d5144');x.restore();
  x.save();x.translate(cx,cy);if(diamond)x.rotate(Math.PI/4);
  dot(8.35,edge);dot(6.48,'rgb('+shade+')');
  x.translate(diamond?-.64:0,-.75);dot(5.78,c);x.restore()
}
function detail(x,column,night,u,v){
  x.drawImage(details,column*384,Number(night)*384,384,384,u-48,v-48,96,96)
}
function drawLight(x,points,color,lit,time,bad,open){
  if(points.length<2)return;
  const p=new Path2D(),u=points.at(-1);
  p.moveTo(...points[0]);for(const [a,b] of points.slice(1))p.lineTo(a,b);
  const shine=bad?'#ffc3d3':'#fffcee',fill=bad?'#ff526e':color;
  x.save();x.lineJoin=x.lineCap='round';
  function pass(n,c){x.lineWidth=n;x.strokeStyle=c;x.stroke(p)}
  x.globalAlpha=.25;pass(22,fill);
  x.globalAlpha=1;pass(6.8+2*boardInk,dark()?'#130a1d':'#2a1636');pass(6.8,fill);pass(2.55,shine);
  if(time&&!lit){x.setLineDash([5,85]);x.lineDashOffset=-time/11;pass(3.8,'white');x.setLineDash([])}
  for(let i=1;i<points.length-1;i++){
    const [a,b]=points[i];
    x.save();x.translate(a,b);
    const r=1+(time?.1*Math.sin(time/196+i):0);
    x.scale(r,r);
    const flare=new Path2D('M0 -11 Q2 -2 11 0 Q2 2 0 11 Q-2 2 -11 0 Q-2 -2 0 -11Z');
    x.strokeStyle=ink;x.lineWidth=5.4;x.stroke(flare);x.lineWidth=2.6;x.strokeStyle=fill;x.stroke(flare);
    x.fillStyle=shine;x.fill(flare);x.restore()
  }
  if(open){
    const rad=20+(time?Math.sin(time/221)*2.4:0);
    x.globalAlpha=.24;oval(x,...u,rad,rad,fill);x.globalAlpha=1;
    oval(x,...u,11,11,fill,'#251536',boardInk);oval(x,...u,4.6,4.6,shine)
  }
  x.restore()
}

export class Drawing {
  constructor(board,canvas,kind){
    this.b=board;this.canvas=canvas;this.kind=kind;this.school=new School(this,skin);
    this.tick=0;this.selected=null;this.hint=null;this.fills=[];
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
    for(const j of B.points)if(!B.jars.some(k=>k.p===j))
      pin(x,...this.point(j),(j%B.stride+Math.floor(j/B.stride))%2,night);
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
    this.run={state:run.state,view:run.view};
    const now=performance.now();
    this.school.update(run.state,run.view,now,animate&&!this.quiet);
    this.draw(now)
  }
  get quiet(){return this.motion.matches}
  showFill(jar){
    if(this.quiet)return;
    const color=lidColors[jar.count];
    this.fills.push({pin:jar.p,n:jar.fill.length,color,start:performance.now()+60})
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
  // One face per connected critter. Splits create a new face in place.
  destroy(){cancelAnimationFrame(this.tick);this.tick=0;this.run=null}
  draw(now=performance.now()){
    if(!this.run||!this.base)return;
    if(this.practice&&!this.canvas.isConnected){this.destroy();return}
    cancelAnimationFrame(this.tick);
    const t=this.quiet?0:now,B=this.b,r=this.run.view,V=this.run.state.values,x=this.canvas.getContext('2d');
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.canvas.width,this.canvas.height);x.drawImage(this.base,0,0);
    this.context(this.canvas);
    const selected=this.selected,H=this.hint;
    const tint=(c,color)=>{const [u,v]=this.center(c);rounded(x,u-46,v-45,92,89,14,color)};
    if(selected?.c!=null)tint(selected.c,this.p.press);
    if(selected?.pin!=null)for(const [c] of r.jars.find(j=>j.p===selected.pin)?.fill||[])tint(c,this.p.press);
    if(H?.c!=null)tint(H.c,this.p.lit);
    if(H?.pin!=null)for(const [c] of r.jars.find(j=>j.p===H.pin)?.fill||[])tint(c,this.p.lit);
    B.holes.forEach(([first,second],i)=>{
      // The pair shares one connected component, even before both ends are occupied.
      const owner=this.school.owners[r.at[first].arms[0]];
      const tint=owner&&skin.tones[owner.shade][0];
      for(const p of [first,second]){
        const [a,b]=this.point(p);
        detail(x,i+2,dark(),a,b);
        if(tint)oval(x,a,b,21.1125,18.8625,null,tint,4.9125)
      }
    });
    const moving=this.school.paint(x,now,this.quiet,dark());
    // Beams run between cell centers, reflecting at each occupied square.
    B.flies.forEach(([d,end],i)=>{
      const f=r.flies[i],col=['#ffb52e','#35c3e8'][i];
      const origin=this.door(d);origin[1]+=9;
      const points=[origin,...f.route.map(c=>this.center(c))];
      if(f.exit!=null&&f.exit>=0){
        const exit=this.door(f.exit);
        if(f.lit)exit[1]-=2;
        points.push(exit)
      }
      else if(f.next!=null)points.push(this.center(f.next));
      drawLight(x,points,col,f.lit,t,f.bad,f.next!=null);
      let [a,b]=this.door(d);const [c,e]=this.door(end);
      const flap=t&&(t+i*900)%3300<138?8:Math.round(3.5+3.5*Math.sin(t*.016+i));
      x.save();x.translate(a,b+(t?Math.sin(t/350+i)*1.7:0));stamp(x,'bee'+i+'-'+flap);x.restore();
      sprite(x,(f.lit?'lit':'bud')+i,c,e,f.lit?78:76,t?.047*Math.sin(t/502+i):0)
    });
    jars(x,this.school,dark(),now,this.quiet);
    B.hearts.forEach((pair,i)=>{for(const p of pair)sprite(x,'heart'+i+r.hearts[i],...this.point(p),58*.9)});
    B.clouds.forEach((p,i)=>sprite(x,'cloud'+r.clouds[i],...this.point(p),64*.9));
    B.tags.forEach(([p,n],i)=>{
      const [a,b]=this.point(p),tag=r.tags[i];sprite(x,'tag'+n+tag.state,a,b,62*.9);
      if(!tag.state&&tag.have)rounded(x,a-13.5,b+13.86,27*tag.have/n,3.24,1.62,'white')
    });
    if(H){
      const pulse=t?Math.sin(t/260)*1.5:0;
      if(H.pin!=null){
        const [a,b]=this.point(H.pin);oval(x,a,b,36,36,'#ffcf3f24','#ffcf3f',3)
      }else{
        const [a,b]=this.center(H.c);
        rounded(x,a-43,b-43,86,86,13,null,'#ffcf3f',3);
        if(!V[H.c])hintArm(x,this,H.c,H.v);
        if(H.ring!=null){const [u,w]=this.point(H.ring);oval(x,u,w,36,36,'#ffcf3f24','#ffcf3f',3)}
      }
    }
    const filling=this.drawFills(x,now);
    if(t&&(moving||filling||this.school.cast.length||B.flies.length||H)&&!this.paused){
      const interval=moving||filling?0:now-this.school.last<3200?35:65;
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
  const [ollie]=await Promise.all([image('hero'+ +data.night+m+ +data.gold+'.webp?v=189'),document.fonts.ready]);
  return resultPostcard(data,logos[+data.night],x=>{
    x.drawImage(ollie,100,0,260,228);
    return {hold:data.weekly}
  },'"M PLUS Rounded 1c",sans-serif',jlCrownAt)
}

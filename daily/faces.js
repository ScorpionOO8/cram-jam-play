const pi=Math.PI,tau=pi*2;
const clamp=t=>Math.max(0,Math.min(1,t));
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function ease(t){t=clamp(t)-1;return 1+2.45*t**3+1.45*t*t}
const mix=(u,v,q)=>u+(v-u)*q;
const midway=([a,b],[c,d],q)=>[mix(a,c,q),mix(b,d,q)];

// Width of the contour in the cast sheet, before the head transform.
export const hatInk=2.5;
export function choosePose(scene,o,f){
  const {now,t,attention,still,dt}=f,L=scene.layout;
  const tone=scene.skin.tones[o.shade],phase=o.dna;
  const [eye,mouth,acc]=scene.skin.cast[o.type];
  const age=now-o.touch,birth=now-o.first;
  let anchor=o.anchor,tree=o.tree,p=L.center(anchor),glass=0,jar=-1;
  if(!still&&o.trip&&now-o.trip.start<310){
    const a=o.trip,q=smooth((now-a.start)/310);
    if(q<.5){anchor=a.c;p=midway(L.center(a.c),L.point(a.via),2*q);tree=a.tree}
    else p=midway(L.point(a.via),p,2*q-1)
  }
  if(o.jar>=0){
    const a=still?1:(now-o.inside)/315;
    p=midway(p,L.point(o.jar),smooth(a*1.28));
    glass=smooth((a-.38)/.62);
    if(a>.61){jar=o.jar;tree=o.top}
  }else if(o.leave&&!still&&now-o.leave.start<268){
    const a=(now-o.leave.start)/268;
    p=midway(L.point(o.leave.p),p,smooth(a));
    glass=1-smooth(a/.59)
  }
  const win=scene.view.won;
  const beat=still?0:Math.sin(pi*clamp((age-35)/497));
  const cheer=win&&!still?Math.sin(pi*clamp((now-scene.win-(o.anchor%5+Math.floor(o.anchor/5))*22)/390)):0;
  const hop=cheer*7*(1-glass);
  p[1]-=hop;
  const faceTime=t+phase*53,blink=!still&&faceTime%4674<125;
  const feeling=!still&&t>0&&faceTime%8830<630;
  const gesture=feeling?Math.sin(pi*(faceTime%8830)/630):0;
  const headRoll=still?0:Math.sin(t/752+phase)*.035+((phase&1)?1:-1)*(.115*beat+.15*gesture);
  const size=(.82+.02*Math.min(5,o.cells.length-1));
  let pop=still?1:ease((birth-50)/155);
  if(!still&&now-o.reappear<209)pop*=.23+.77*ease((now-o.reappear)/209);
  const pulse=still?0:.021*Math.sin(t/650+phase)+.046*beat-.047*gesture;
  const sc=size*pop*(.95+.085*beat+.05*glass);
  const y=p[1]+mix(-14*size,6.18,glass)-(still?0:Math.sin(t/646+phase)*1.1+2.4*gesture)*(1-glass);
  const pitch=scene.values[anchor]===1?-1:1;
  const slope=pitch*(L.flip?-1:1);
  const glance=attention&&Math.atan2(attention[1]-y,attention[0]-p[0]);
  const easing=still?1:1-Math.exp(-dt/106);
  const gx=still?0:attention?Math.cos(glance)*1.42:Math.sin(t/860+phase)*.82;
  const gy=still?0:attention?Math.sin(glance)*1.42:Math.cos(t/1070+phase)*.58;
  o.gaze[0]=mix(o.gaze[0],gx,easing);o.gaze[1]=mix(o.gaze[1],gy,easing);
  const look=scene.view.flies.some(f=>f.route.includes(anchor));
  o.mask=mix(o.mask,+(look&&glass<.5),still?1:1-Math.exp(-dt/64));
  if(o.mask<.015)o.mask=0;if(o.mask>.985)o.mask=1;
  const q=o.mask;
  return {x:p[0],y:p[1],faceY:y,angle:headRoll*(1-q)*(1-glass),hop,sc,tree,slope,glass,jar,size:size*pop,armInk:hatInk*size*.95,
    skin:scene.skin,tint:tone,night:f.night,ink:f.ink,
    sx:sc*(1+pulse),sy:sc*(1-pulse),
    full:glass<.06&&pop>.4,hat:scene.layout.kind==='party'?6:acc,accessory:o.shade,
    wobble:still?0:Math.sin(t/487+phase)*.052+Math.sin(age/55)*Math.exp(-Math.max(0,age)/227)*.24,
    lift:still?0:Math.sin(t/405+phase)*1.25+beat*1.9,
    mouth,eye,blink,happy:win||!still&&((age>260&&age<555&&o.merged)||(o.jar>=0&&now-o.inside>243&&now-o.inside<808)),
    swirl:o.loop,mask:q,phase:still?0:Math.sin(t/127),
    gulp:still?0:beat*(o.merged?1:.45)+gesture*(phase%4===1?.57:0),
    gaze:o.gaze}
}

const head=new Path2D('M-12 17.6C-14 8 -23.9 8 -23.9 -6C-23.9 -35 23.9 -35 23.9 -6C23.9 8 14 8 12 17.6Q0 22.6 -12 17.6Z');
const tapered=new Path2D('M-14.12 12.88 C-17.81 7.43 -23.9 4.8 -23.9 -6 C-23.9 -35 23.9 -35 23.9 -6 C23.9 4.8 17.81 7.43 14.12 12.88 C10.25 18.6 -10.25 18.6 -14.12 12.88 Z');
function local(x,h){
  x.translate(h.x,h.faceY);x.rotate(h.angle);x.scale(h.sx,h.sy)
}
function clothes(x,h,layer){
  if(!h.hat||h.glass>.58||h.mask>.69)return;
  x.save();
  x.translate(0,-22);x.rotate(h.wobble*(h.hat===19?.25:1));
  x.scale(1,1+h.wobble*.34);
  x.translate(0,22-(h.hat===11?h.lift:Math.max(0,h.lift)*.44));
  h.skin.draw(x,layer+h.hat+'.'+h.accessory);
  x.restore()
}

export function castHead(path,h){
  if(h.sc<.04||h.glass>.63)return;
  const pose=new DOMMatrix().translateSelf(h.x,h.faceY).rotateSelf(h.angle*180/Math.PI).scaleSelf(h.sx,h.sy);
  path.addPath(h.short<2?tapered:head,pose)
}
export function behind(x,h){
  const shape=h.short<2?tapered:head;
  if(h.sc<.04||h.glass>.63)return;
  x.save();local(x,h);
  clothes(x,h,'e');
  x.lineWidth=2*hatInk;x.strokeStyle=h.ink;x.fillStyle=h.ink;x.stroke(shape);x.fill(shape);x.restore()
}
function dot(x,X,Y,w,h,c){
  x.fillStyle=c;x.beginPath();x.ellipse(X,Y,w,h,0,0,tau);x.fill()
}
export function features(x,h){
  const {eye,mouth,gaze,skin}=h,draw=skin.draw;
  const gap=eye===1?11.4:eye===4||eye===8?13:12.4;
  for(const d of [-1,1])dot(x,d*(gap+4.4),5,4.8,3,h.tint[2]);
  if(mouth===1)draw(x,'whiskers');
  const positions=eye===5?[0]:eye===10?[-11.53,0,11.53]:[-gap,gap];
  x.strokeStyle='#261833';x.lineCap=x.lineJoin='round';
  if(h.swirl||h.happy||h.blink){
    x.lineWidth=h.swirl?1.9:2.8;
    for(const u of positions){
      const v=eye===10&&!u?-6.53:eye===5?-2.38:-1;
      x.beginPath();
      if(h.swirl){
        for(let i=0;i<=30;i++){
          const r=.6+i*.17,a=(i*.45+h.phase*.5)*(u<0?-1:1);
          x.lineTo(u+Math.cos(a)*r,v+Math.sin(a)*r)
        }
      }else if(h.happy)x.arc(u,v+3.4,4.6,1.15*pi,1.85*pi);
      else{x.moveTo(u-4.35,v);x.quadraticCurveTo(u,v+2,u+4.35,v)}
      x.stroke()
    }
  }else{
    x.save();x.translate(...gaze);
    draw(x,'eye'+eye+'.'+h.accessory);
    x.restore()
  }
  // Frames stay in place over moving pupils, blinks and smiles.
  if(eye===8)draw(x,'frame'+(h.glass>.58?0:h.hat));
  x.save();if(eye===5)x.translate(0,3.22);
  if(h.swirl){
    x.strokeStyle='#391c3d';x.lineWidth=2.7;x.beginPath();x.moveTo(-5,6);
    x.quadraticCurveTo(-2.5,3.4,0,6);x.quadraticCurveTo(2.5,8.6,5,6);x.stroke()
  }else if(h.gulp>.48&&!h.happy&&mouth!==9){
    const r=h.gulp*3.3;
    dot(x,0,6,2.8+r,3.2+r,'#321b35');dot(x,0,7+r*.4,1.5+r*.54,.9+r*.44,'#ff7d9b')
  }else draw(x,(h.happy?'happy':'m')+mouth+(eye===8?'g':''));
  x.restore()
}
export function portrait(x,h){
  if(h.sc<.04||h.glass>.63)return;
  x.save();local(x,h);
  const shape=h.short<2?tapered:head;
  x.fillStyle=h.tint[0];x.fill(shape);
  x.save();x.clip(shape);
  x.save();x.beginPath();x.rect(-30,-35,60,44);x.clip();
  x.beginPath();x.rect(-31,-36,62,46);x.ellipse(-4.9,-7,26.8,34,.35,0,tau);
  x.fillStyle=h.tint[1];x.fill('evenodd');x.restore();
  x.strokeStyle=h.tint[3];x.lineWidth=4;x.lineCap='round';x.beginPath();
  x.arc(0,-1.9,20.9,pi*1.13-h.angle,pi*1.31-h.angle);x.stroke();x.restore();
  if(h.mask<.52)features(x,h);
  x.translate(0,-2);clothes(x,h,'h');
  if(h.mask>.01){
    x.globalAlpha*=Math.min(1,h.mask*1.8);
    x.translate(0,1.5-31*(1-h.mask));
    x.scale(1.15,1.15);h.skin.draw(x,'mask'+ +h.night);
  }
  x.restore()
}

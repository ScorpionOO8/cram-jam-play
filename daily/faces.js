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
  }
  const win=scene.view.won;
  const beat=still?0:Math.sin(pi*clamp((age-35)/497));
  const cheer=win&&!still?Math.sin(pi*clamp((now-scene.win-scene.ripple(o.anchor))/430)):0;
  const hop=cheer*7.5*(1-glass);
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
    mark:marks[o.type],peer:still?0:Math.sin(t/1300+phase)*1.7,cheering:win,
    mouth,eye,blink,happy:win||!still&&((age>260&&age<555&&o.merged)||(o.jar>=0&&now-o.inside>243&&now-o.inside<808)),
    swirl:o.loop,mask:q,phase:still?0:Math.sin(t/127),
    gulp:still?0:beat*(o.merged?1:.45)+gesture*(phase%4===1?.57:0),
    gaze:o.gaze}
}

// The markings some critters wear on the brow, by their place in the cast. Darker or paler tones of their own color.
const marks={1:'ink',3:'squiggle',5:'scales',6:'bands',8:'patches',9:'tabby',12:'cap',16:'curl',17:'peak',19:'stars',21:'angel',
  23:'bands',27:'sparks',35:'peak',37:'saw',38:'sand',41:'mottle',43:'waves',44:'mottle',51:'pebbles',81:'tabby',82:'sand'};
const star='M-.14 -.88Q0 -1.16 .14 -.88L.39 -.41 .89 -.32Q1.15 -.27 .94 -.05L.55 .31 .65 .79Q.7 1.06 .44 .92L0 .68 -.48 .92Q-.71 1.04 -.65 .78L-.56 .3 -.93 -.08Q-1.13 -.28 -.86 -.33L-.36 -.41Z';
const flare='M0 -1Q.15 -.17 .8 0Q.15 .17 0 1Q-.15 .17 -.8 0Q-.15 -.17 0 -1Z';
const tone=(a,b,t)=>'rgb('+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)))+')';
const shapes=new Map(),shape=d=>{let p=shapes.get(d);if(!p)shapes.set(d,p=new Path2D(d));return p};
export function markings(x,h){
  if(!h.mark)return;
  const [base,shade,,bright]=h.tint,deep=tone(base,shade,.62),dark=tone(base,shade,.95);
  const fill=(d,c)=>{x.fillStyle=c;x.fill(shape(d))},line=(d,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.stroke(shape(d))};
  const spots=(c,l)=>{x.fillStyle=c;for(const [a,b,r,s=r,t=0] of l){x.beginPath();x.ellipse(a,b,r,s,t,0,tau);x.fill()}};
  const at=(d,a,b,s,t)=>{x.save();x.translate(a,b);x.rotate(t);x.scale(s,s);fill(d,bright);x.restore()};
  x.save();x.lineCap=x.lineJoin='round';
  switch(h.mark){
    case 'ink':fill('M-32 -40H32V-12.5C28 -12.5 27 -16 23.5 -16C20 -16 20 -10.4 16.4 -10.4C12.8 -10.4 13.2 -17 9.4 -17C5.8 -17 6.2 -13.8 3 -13.8C0 -13.8 .2 -7.4 -3.2 -7.4C-6.6 -7.4 -5.8 -16.5 -9.8 -16.5C-13.6 -16.5 -13 -11.6 -16.6 -11.6C-20 -11.6 -20 -15.4 -24 -15.4C-28 -15.4 -28 -12 -32 -12Z',tone(shade,'#2a1636',.22));break;
    case 'squiggle':line('M-7.6 -15.6C-5.4 -21.6 -1.6 -21.2 -2.4 -16.4C-3 -12.4 1.8 -11.8 3.2 -16.2C4.6 -21 8.6 -20.8 7.9 -16.4C7.3 -12.6 11 -12 13.6 -15.6',2.7,dark);break;
    case 'scales':line('M-8.6 -21.4A3.6 3.6 0 0 0 -1.4 -21.4A3.6 3.6 0 0 0 5.8 -21.4A3.6 3.6 0 0 0 13 -21.4M-5 -16.4A3.6 3.6 0 0 0 2.2 -16.4A3.6 3.6 0 0 0 9.4 -16.4A3.6 3.6 0 0 0 16.6 -16.4M-1.4 -11.4A3.6 3.6 0 0 0 5.8 -11.4',1.9,dark);break;
    case 'bands':line('M-27 -13.4Q0 -20.6 27 -13.4',3.5,deep);line('M-24 -20.4Q0 -27.6 24 -20.4',3.3,deep);break;
    case 'patches':fill('M6.4 -32C4.2 -25 7.4 -20.4 4.9 -13.6C2.6 -7.4 4.4 -.6 10.4 1.2C16.4 2.8 21.4 -.6 28 .4V-32Z',dark);fill('M-17.4 -32C-18.6 -24.6 -14 -20.2 -9.2 -21.6C-4.6 -23 -5.4 -27.6 -4 -32Z',dark);break;
    case 'tabby':fill('M-2.2 -31H2.2L.5 -14.4Q0 -13.2 -.5 -14.4Z',dark);for(const d of [-1,1]){x.save();x.scale(d,1);fill('M6 -31L10.6 -29.6L7.4 -17.4Q6.6 -16.4 6.2 -17.6Z',dark);fill('M27 -10.6L18.6 -8.6Q17.8 -8 18.8 -7.6L27 -6.4Z',dark);x.restore()}break;
    case 'cap':{const d='M-32 -18Q0 -6.6 32 -18V-40H-32Z';fill(d,tone(base,shade,.8));x.save();x.clip(shape(d));line('M-26 -26L-10 -10M-17 -29L2 -10M-7 -30L13 -10M3 -30L23 -10M26 -26L10 -10M17 -29L-2 -10M7 -30L-13 -10M-3 -30L-23 -10',1.25,tone(shade,'#2a1636',.2));x.restore();break}
    case 'saw':fill('M-32 -40H32V-15L26 -17.4L20.6 -12.6L15.4 -17.6L10 -12.4L5 -17.6L0 -12L-5 -17.6L-10 -12.4L-15.4 -17.6L-20.6 -12.6L-26 -17.4L-32 -15Z',deep);break;
    case 'curl':line('M-1.6 -13C5.4 -9.6 13.6 -13.6 12 -19.2C10.6 -23.6 4.4 -22.4 5.2 -18.4C5.8 -16 8.8 -16.4 8.5 -18.4',2.3,bright);break;
    case 'stars':at(star,3.6,-17.6,4,.12);at(star,12.6,-12.6,2.5,-.3);at(star,-5,-13,2.1,.3);break;
    case 'angel':line('M6.8 -31C8.4 -23 9.2 -17 8.8 -10.4M-6.8 -31C-8.4 -23 -9.2 -17 -8.8 -10.4',3,deep);line('M0 -31V-13.4',3,deep);break;
    case 'mottle':spots(deep,[[4.4,-20.6,3.1,2.4,-.3],[-3.6,-15,2.4,1.9,.2],[12.8,-15.6,2.6,2,.5],[5.4,-13,1.5],[-7,-23,1.7,1.3],[17.8,-10.4,1.3],[11.6,-22.4,1.2],[-8.6,-11.6,1.2],[.4,-24.6,1]]);break;
    case 'waves':line('M-4 -19.4Q-.6 -23 2.8 -19.4T9.6 -19.4T16.4 -19.4M1.6 -12.6Q5 -16.2 8.4 -12.6T15.2 -12.6T22 -12.6',2.3,bright);break;
    case 'sparks':at(flare,4.6,-17,5.4,.1);at(flare,12.8,-12.4,3.1,-.1);at(flare,-4.4,-12.8,2.5,0);break;
    case 'peak':fill('M-32 -40H32V-12.6C24 -15.4 16.4 -17.6 9.8 -14.6C4.4 -12.2 1.6 -10 0 -6.6C-1.6 -10 -4.4 -12.2 -9.8 -14.6C-16.4 -17.6 -24 -15.4 -32 -12.6Z',deep);break;
    case 'sand':spots(dark,[[-3.4,-20.4,1.2],[4.4,-23,1],[8.8,-17.8,1.4],[1.4,-16,1],[14.6,-13.4,1.1],[-6.4,-14,1.1],[5.6,-12,1],[17.4,-17.4,.8],[-1.2,-11,.8]]);spots(bright,[[.8,-20.2,1],[-7.4,-17.2,.9],[12.6,-20.2,1],[10.6,-13.2,.8],[4.8,-19.4,.7],[-3,-14.6,.7]]);break;
    case 'pebbles':spots(deep,[[4.2,-19.4,5.2,3.7,-.2],[13.6,-13,3.7,2.9,.35],[-4.4,-13,3.4,2.6,-.1]]);break
  }
  x.restore()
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
  const outline=h.short<2?tapered:head;
  if(h.sc<.04||h.glass>.63)return;
  x.save();local(x,h);
  clothes(x,h,'e');
  x.lineWidth=2*hatInk;x.strokeStyle=h.ink;x.fillStyle=h.ink;x.stroke(outline);x.fill(outline);x.restore()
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
  const outline=h.short<2?tapered:head;
  x.fillStyle=h.tint[0];x.fill(outline);
  x.save();x.clip(outline);
  markings(x,h);
  // The shade keeps to the same side however the head tilts.
  const a=Math.cos(h.angle),b=Math.sin(h.angle);
  x.save();x.beginPath();x.rect(-31,-36,62,45);x.clip();
  x.beginPath();x.rect(-32,-37,64,50);x.closePath();x.ellipse(-5*a-2*b,-5+5*b-2*a,26.5,34,.35-h.angle,0,tau);
  x.fillStyle=h.tint[1];x.fill('evenodd');x.restore();
  x.strokeStyle=h.tint[3];x.lineWidth=4;x.lineCap='round';x.beginPath();
  x.arc(0,-1.9,20.9,pi*1.13-h.angle,pi*1.31-h.angle);x.stroke();x.restore();
  if(h.mask<.52)features(x,h);
  x.save();x.translate(0,-2);clothes(x,h,'h');x.restore();
  if(h.mask>.01)visor(x,h);
  x.restore()
}
// The welding hood an octopus pulls down while a firefly's light crosses it, with its eyes behind the dark glass.
const hood=new Path2D('M-30 24V-8C-30 -44 30 -44 30 -8V24Q30 31 23 31H-23Q-30 31 -30 24Z');
function visor(x,h){
  const q=h.mask*h.mask*(3-2*h.mask);
  x.translate(0,-34*(1-q));x.globalAlpha*=Math.min(1,q*1.6);x.lineJoin=x.lineCap='round';
  x.lineWidth=2*hatInk;x.strokeStyle=h.ink;x.stroke(hood);x.fillStyle='#6971a9';x.fill(hood);
  x.save();x.clip(hood);dot(x,-4,-10,30,40,'#8ea2c8');
  x.fillStyle='#d2dae9';x.beginPath();x.ellipse(-16,-22,6,13,-.5,0,tau);x.fill();x.restore();
  x.fillStyle=h.ink;x.beginPath();x.roundRect(-20,-16.5,40,19,6);x.fill();
  x.save();x.beginPath();x.roundRect(-17.5,-14,35,14,4.2);x.fillStyle='#1f3a3a';x.fill();x.clip();
  x.fillStyle='#2f6459';x.fillRect(-17.5,-14,35,4.6);
  for(const d of [-1,1]){
    const u=d*7+h.peer,v=-6.6;x.strokeStyle='#d9fff1';x.lineWidth=2.4;x.beginPath();
    if(h.cheering){x.arc(u,v+1.8,3.2,pi*1.12,pi*1.88);x.stroke()}
    else if(h.blink){x.moveTo(u-2.8,v+.4);x.lineTo(u+2.8,v+.4);x.stroke()}
    else{dot(x,u,v,2.7,3.9,'#d9fff1');dot(x,u,v+2.1,1.7,1.2,'#8fdcc4')}
  }
  x.fillStyle='rgba(255,255,255,.34)';x.beginPath();x.moveTo(-14.6,-14);x.lineTo(-10.6,-14);x.lineTo(-15.4,0);x.lineTo(-19.4,0);x.closePath();x.fill();x.restore();
  for(const d of [-1,1]){dot(x,d*30,-6,5.6,5.6,h.ink);dot(x,d*30,-6,3.4,3.4,'#b0bed9')}
}

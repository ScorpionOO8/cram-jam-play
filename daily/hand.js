// The game's little hand, for the first lesson: two taps in time with the glowing square, then it rests.
export const BEAT=940;
const ink='#2a1636',clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const gloves=Array.from({length:17},(_,i)=>{
  const p=i/16,d=3.6*p;
  return new Path2D('M-3.7 18 Q'+(-4.1-2*p)+' 11 -3.3 '+(3.4+d)+' c0 -4.5 6.7 -4.5 6.7 0 L3.9 12 C5.3 8.6 10 9 10.9 12.8 C13 10.4 16.8 11.7 17.4 15.1 C19.9 13.4 23.3 15.3 23.3 18.8 V21.3 C23.3 26.5 19.4 29.2 18.2 33 H3.4 C2.5 29.3 -5.2 25.8 -9.1 19.7 C-12 15.4 -7.1 12.8 -3.7 18Z')
});
const fold=new Path2D('M-10 17 Q-4 25 4 28 C12 30.7 21 26.4 23.4 19 L24 34 H-10Z'),cuff=new Path2D();
cuff.roundRect(.6,30.5,20.3,8.8,4.2);
function drawGlove(x,p){
  const glove=gloves[Math.round(p*16)],box=(l,t,w,h,r,c)=>{x.beginPath();x.roundRect(l,t,w,h,r);x.fillStyle=c;x.fill()};
  x.lineJoin=x.lineCap='round';
  x.save();x.translate(0,3);x.fillStyle='#24163142';x.fill(glove);x.fill(cuff);x.restore();
  x.strokeStyle=ink;x.lineWidth=3.7;x.stroke(glove);x.fillStyle='#fff7e5';x.fill(glove);
  x.save();x.clip(glove);x.fillStyle='#f3c6ac';x.fill(fold);x.restore();
  x.lineWidth=1.55;x.strokeStyle='#56364a';x.beginPath();x.moveTo(-3.7,18);x.lineTo(-1.5,20.6);
  for(const [u,v] of [[3.9,11.9],[10.9,12.8],[17.4,15.1]]){x.moveTo(u,v);x.lineTo(u,v+4.3)}
  x.stroke();
  x.lineWidth=1.8;x.strokeStyle='#fff';x.beginPath();x.moveTo(-1.1,6+3.6*p);x.quadraticCurveTo(-1.4,3.1+3.6*p,.2,2.7+3.6*p);x.stroke();
  x.strokeStyle=ink;x.lineWidth=3.7;x.stroke(cuff);x.fillStyle='#25a3ab';x.fill(cuff);
  box(1,30.7,19.5,5.5,2.75,'#66e1d7');box(3.7,31.5,6.2,1.8,.9,'#c7fff0')
}
// t is the time since it appeared, or -1 to hold it still.
export function hand(x,[a,b],t){
  const beat=t%BEAT,p=ease(t<0||t>=2*BEAT?0:Math.min((beat-125)/170,(625-beat)/260)),lift=8*(1-p),size=.89*(1-.06*p);
  x.save();x.translate(a+lift,b+lift);x.scale(size,size);x.rotate(-.44+.15*p);x.globalAlpha=t<0?1:ease(t/145);
  if(p>.04){
    x.save();x.globalAlpha*=p;x.lineCap='round';x.beginPath();
    for(const angle of [-1.12,-.28,.56]){const u=Math.sin(angle),v=-Math.cos(angle),r=11+3*p;x.moveTo(8*u,8*v);x.lineTo(r*u,r*v)}
    x.strokeStyle=ink;x.lineWidth=5;x.stroke();x.strokeStyle='#ffdf65';x.lineWidth=2.7;x.stroke();x.restore()
  }
  x.scale(.89,1);x.translate(0,-3.6*p);drawGlove(x,p);x.restore()
}

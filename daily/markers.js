// From the game’s Path renderer. See tools/daily-markers.mjs.
const U=100;let JLCROWN;
const jlMix=(a,b,t)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),p=h(a),q=h(b);return'#'+p.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(q[i]-v)*t))).toString(16).padStart(2,'0')).join('')};
const CEL={D:false,classic:false,get ink(){if(this.classic)return this.D?'#130a1d':'#2a1636';return this.D?'#24203b':'#2e253e'},get cast(){if(this.classic)return this.D?'rgba(6,2,14,.31)':'rgba(58,22,74,.15)';return this.D?'rgba(12,16,41,.32)':'rgba(48,35,66,.2)'},m:new Map(),t:new Map()};
const celHsl=c=>{const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2,s=d?d/(1-Math.abs(2*l-1)):0;let h=0;if(d)h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l]};
const celHex=(h,s,l)=>{h=((h%360)+360)%360;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
// the darker tone of a colour: not a greyer one, but one whose hue has moved on (yellow to orange, green to teal, blue to indigo)
function celShade(c){
  let v=CEL.m.get(c);if(v)return v;if(!/^#[0-9a-f]{6}$/i.test(c))return c;const[h,s,l]=celHsl(c);
  if(s<.16||l>.93)v=jlMix(c,'#6a55a6',l>.6?.3:.34);
  else{const w=h<24||h>=300?-14:h<75?-17:h<120?16:h<175?15:h<235?13:6;v=celHex(h+w,Math.min(1,s*(h>=205&&h<300?.78:h<24||h>=300?.84:.92)),l*(h>=24&&h<75?.83:h<24||h>=300?.83:.8))}
  if(CEL.m.size>900)CEL.m.clear();CEL.m.set(c,v);return v;
}
function mxOval(x,u,v,w,h,col){
  x.fillStyle=col;x.beginPath();x.ellipse(u,v,w,h,0,0,Math.PI*2);x.fill()
}
export function jlCrownAt(x,X,Y,s,thin,worn=false,inkScale=thin?.84:.62){const p=JLCROWN||(JLCROWN=new Path2D('M2.6 15 1 4.6l5 3.5L10 1.6l4 6.5 5-3.5L17.4 15z'));x.save();x.translate(X,Y);x.scale(s,s);x.translate(-10,-9);x.lineJoin='round';

  const edge=worn?(CEL.D?'#130a1d':'#2a1636'):CEL.ink;
  x.strokeStyle=edge;x.lineWidth=1.6+inkScale*(thin?3.2:4.8)/s;x.stroke(p);
  const K=null;x.fillStyle=x.strokeStyle=K?K.d:'#f39a1e';x.lineWidth=1.6;x.stroke(p);x.fill(p);x.save();x.clip(p);x.translate(-1,-1.5);x.fillStyle=K?K.b:'#ffcf3f';x.fill(p);x.restore();x.strokeStyle=K?K.h:'#fff3bd';x.lineWidth=1.3;x.lineCap='round';x.beginPath();x.moveTo(3.1,7.6);x.lineTo(3.7,9.6);x.stroke();
  if(worn){
    x.lineWidth=.7;x.beginPath();x.moveTo(8.1,7.1);x.lineTo(9.9,4.2);x.stroke()
  }
  for(const[a,c,r]of[[5.3,K?K.g[0]:'#39b6ff',1],[10,K?K.g[1]:'#ff4f7c',1.45],[14.7,K?K.g[2]:'#39b6ff',1]]){
    const rim=r+(worn?.8:.58);mxOval(x,a,11.7,rim,rim,edge);mxOval(x,a,11.7,r,r,c);
    if(worn)mxOval(x,a-r*.33,11.7-r*.34,r*.3,r*.3,'#fff3bd')
  }
  x.restore()
}
const FIREP='M0,-11C3.85,-6.05 8.25,-2.75 7.7,3.3C7.48,8.25 3.85,11 0,11C-3.85,11 -7.48,8.25 -7.7,3.3C-7.92,-.55 -5.5,-3.3 -3.85,-4.95C-3.3,-2.2 -1.65,-.55 0,0C.55,-3.85 -1.1,-7.15 0,-11Z',
  FIREQ='M0,-2.05C2.12,.67 4.54,2.49 4.24,5.82C4.11,8.54 2.12,10.05 0,10.05C-2.12,10.05 -4.11,8.54 -4.24,5.82C-4.36,3.7 -3.03,2.19 -2.12,1.28C-1.82,2.79 -.91,3.7 0,4C.3,1.88 -.61,.07 0,-2.05Z';
function celFire(x,X,Y,r,edge){const s=r/11,o=new Path2D(FIREP),q=new Path2D(FIREQ);x.save();x.translate(X,Y);x.scale(s,s);x.lineJoin='round';

  x.strokeStyle=CEL.ink;x.lineWidth=edge==null?2.6/Math.max(.4,s)*.9+1.4:2*edge/s;x.stroke(o);x.fillStyle='#ff7a2f';x.fill(o);x.save();x.clip(o);x.fillStyle='#ffa53d';x.beginPath();x.ellipse(-2.5,-1,5,9,-.25,0,7);x.fill();x.restore();x.fillStyle='#ffd23f';x.fill(q);x.restore()}
export function puzzleMarker(x,board,{star=false,party=false,locked,done,crown,accent,dark,lagoon=false,medalEdge=0}){
  CEL.D=dark;
  const edge=locked?(dark?'#2c2b43':'#403b53'):'#25192f';
  const rim=locked?(dark?'#7885a7':'#b2afbc'):jlMix(accent,'#fff2db',done?.12:.47);
  const face=locked?(dark?'#414e69':'#dad8de'):'#fff2db';
  x.save();x.lineJoin=x.lineCap='round';
  function layer(inner,dy,fill,stroke,width){
    const shape=new Path2D();
    if(star){
      const r=inner?17.6:21.5;
      for(let k=0;k<10;k++){
        const a=k*Math.PI/5-Math.PI/2,m=k%2?r*.66:r;
        shape[k?'lineTo':'moveTo'](Math.cos(a)*m,Math.sin(a)*m+dy);
      }
      shape.closePath();
    }else shape.arc(0,dy,inner?19.6:24,0,Math.PI*2);
    x.fillStyle=fill;x.fill(shape);
    if(width>0){x.strokeStyle=stroke;x.lineWidth=width;x.stroke(shape)}
  }
  if(party){
    // Scallops like the special stops on the path, scaled to the calendar.
    function petals(r,dy,fill){
      x.beginPath();
      for(let i=0;i<14;i++){
        const a=i*Math.PI/7,X=Math.cos(a)*24,Y=Math.sin(a)*24+dy;
        x.moveTo(X+r,Y);x.arc(X,Y,r,0,2*Math.PI);
      }
      x.fillStyle=fill;x.fill();
    }
    const tip=lagoon?6.2:6.5;petals(tip,1.5,edge);petals(tip,0,edge);
    petals(5,1.5,locked?'#70768a':'#df9254');petals(5,0,locked?rim:'#ffcf67');
  }
  // The star uses broad strokes to round its tips. Thin only the exposed rim.
  const border=medalEdge?2*medalEdge:lagoon?2.8:3.3,w=star?14:border;
  const cast=lagoon?'#21132f1b':'#21132f30';
  layer(false,lagoon?3.6:4.6,cast,cast,w);
  layer(false,2,edge,edge,w);
  layer(false,0,edge,edge,w);
  layer(false,2,celShade(rim),celShade(rim),w-border);
  layer(false,0,rim,rim,w-border);
  layer(true,0,edge,edge,star?10.2:lagoon?1.25:1.55);
  if(star)layer(true,0,face,face,lagoon?7.9:7.4);
  else{x.fillStyle=face;x.beginPath();x.arc(0,0,lagoon?19:18.85,0,Math.PI*2);x.fill()}
  if(star){
    if(done)celFire(x,0,-.65,11);
    else{
      x.save();x.translate(0,-.65);
      x.strokeStyle=locked?(dark?'#abb5ca':'#8c879e'):'#d9485e';
      x.lineWidth=lagoon?1.85:2.2;x.stroke(new Path2D(FIREP));x.restore();
    }
  }else{
    const {W,H,outline:p}=board,m=Math.max(W,H);
    const scale=Math.min(26/m,31/Math.hypot(W,H))/U;
    x.save();x.scale(scale,scale);x.translate(-W*U/2,-H*U/2);
    x.lineWidth=(lagoon?(done?2.5:1.5):(done?3:1.95))/scale;
    x.strokeStyle=locked?(dark?'#adb9d4':'#9d99aa'):done?edge:jlMix(accent,edge,.58);
    x.stroke(p);
    if(done){
      x.fillStyle=celShade('#46c5cb');x.fill(p,'evenodd');x.clip(p,'evenodd');
      x.translate(-.7/scale,-1.25/scale);x.fillStyle='#46c5cb';x.fill(p,'evenodd');
    }
    x.restore();
  }
  if(crown)jlCrownAt(x,0,star||party?-29:-26,1.15);
  x.restore();
}

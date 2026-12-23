import {portrait,behind,castHead,features,markings,choosePose,hatInk} from './faces.js?v=282';
const pi=Math.PI,turn=2*pi;
// How far the two tips of a ring stay from the middle of its last cell.
export const tipGap=8;
const clamp=v=>Math.max(0,Math.min(1,v));
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t;
const red=['#ed3d61','#c4174e','#ff8195','#ffb1b8'];
function blend(a,b,t){
  if(t>=1||a===b)return b;
  return a.map((s,i)=>{
    const rgb=[1,3,5].map(j=>Math.round(mix(parseInt(s.slice(j,j+2),16),parseInt(b[i].slice(j,j+2),16),t)));
    return 'rgb('+rgb.join(',')+')'
  })
}
function spot(path,x,y,r){
  path.moveTo(x+r,y);path.arc(x,y,r,0,turn);path.closePath();
}
const layer=(armInk=hatInk*.82*.95)=>({armInk,edge:new Path2D(),shade:new Path2D(),light:new Path2D(),dots:new Path2D()});
function disk(body,x,y,r){
  // Scale the ink and highlight with the last few pixels of a dive.
  const k=Math.min(1,r/4.5);
  spot(body.edge,x,y,r+body.armInk*k);spot(body.shade,x,y,r);spot(body.light,x,y-k,r-k);
}

// Stroke a taper using two rails normal to the centerline. The three passes
// share the normals, so the darker underside never detaches from a curl.
function skin(b,P,cup=true,small=false){
  const n=P.length;if(n<2)return;
  let left=small?8:4,sign=1;
  for(let i=0;i<n;i++){
    const p=P[i],a=P[Math.max(0,i-1)],c=P[Math.min(i+1,n-1)];
    const dx=c[0]-a[0],dy=c[1]-a[1],r=Math.hypot(dx,dy)||1;
    p[3]=dy/r;p[4]=-dx/r;
    if(cup&&i){
      const ex=p[0]-a[0],ey=p[1]-a[1],d=Math.hypot(ex,ey);
      if(d<.001)continue;
      if(Math.abs(ex)>.15*d)sign=ex<0?1:-1;
      while(left<=d){
        const t=left/d,rad=mix(a[2],p[2],t),h=sign*rad*.42/d;
        spot(b.dots,a[0]+t*ex+h*ey,a[1]+t*ey-h*ex,Math.max(1.18,.395*rad));
        left+=small?7:7.5
      }
      left-=d;
    }
  }
  function shape(path,g,x,y){
    const a=P[0],z=P[n-1],r=a[2]+g;
    path.moveTo(a[0]+x+a[3]*r,a[1]+y+a[4]*r);
    for(const d of [1,-1]){
      const last=d===1?z:a;
      let u,v;
      for(let q=0;q<n;q++){
        const p=P[d===1?q:n-1-q],t=d*Math.max(.4,p[2]+g);
        const X=p[0]+x+p[3]*t,Y=p[1]+y+p[4]*t;
        if(q)path.quadraticCurveTo(u,v,(X+u)/2,(Y+v)/2);
        u=X;v=Y
      }
      path.lineTo(u,v);
      const theta=Math.atan2(last[4]*d,last[3]*d);
      path.arc(last[0]+x,last[1]+y,Math.max(.4,last[2]+g),theta,theta+pi)
    }
    path.closePath()
  }
  const k=small?Math.min(1,P[0][2]/3.1):1;
  shape(b.edge,b.armInk*k,0,0);
  shape(b.shade,0,0,0);
  shape(b.light,-1.48*k,-.84*k,-1.33*k);
}

// Idle legs tuck under the mantle. Length, curl and angle each ease separately
// when one of them becomes a full branch or grows back after an undo.
function feet(b,h,o,f){
  const count=Math.max(0,8-Math.max(2,h.tree.tips));
  const sides=count===6?2:count>=4?1:0,front=count-sides;
  const sign=h.slope;
  if(!o.legs)o.legs=[];
  const K=h.size/.82*(1-h.glass);
  if(K<.03)return;
  h.short=count;
  const rim=(count===0?6.2:count===1?6.7:7.5)*K;
  if(count===0&&h.roots?.[0]&&h.roots?.[1]){
    spot(b.edge,h.x,h.y-.6*K,rim+b.armInk);spot(b.shade,h.x,h.y-.6*K,rim)
  }else disk(b,h.x,h.y-.6*K,rim);
  for(let i=0;i<6;i++){
    const a=i<2?[-86,-54][i]:-43+143*(i-1)/(front+1);
    const show=i<2?i<sides:i-2<front;
    const leg=o.legs[i]??={a:sign*a*pi/180,v:+show};
    const q=f.still?1:1-Math.exp(-f.dt/77);
    leg.v=mix(leg.v,+show,q);
    if(show)leg.a=mix(leg.a,sign*a*pi/180,q);
    if(leg.v<.035)continue;
    const phase=o.dna+i*2.3,age=f.now-o.touch;
    const flick=f.still?0:Math.sin(Math.PI*clamp((age-65-i*13)/460))*.36;
    const angle=leg.a+(f.still?0:.08*Math.sin(f.t/565+phase));
    const spin=Math.sign(angle)*(1.88+.29*Math.sin(f.t/978+phase)+flick);
    const size=leg.v*K,step=(3.04+.25*Math.abs(Math.sin(angle)))*size;
    let x=h.x+6.5*size*Math.sin(angle),y=h.y+6.5*size*Math.cos(angle);
    const points=[];
    for(let j=0;j<8;j++){
      const t=j/7,w=(2.4+2.7*(1-t)**1.2)*K*Math.sqrt(leg.v),ang=angle+spin*t**2.6;
      points.push([x,y,w]);x+=step*Math.sin(ang);y+=step*Math.cos(ang)
    }
    if(count===1&&i===2&&leg.v>.5)h.foot=points;
    skin(b,points,true,true)
  }
}
function relax(P){
  for(let step=0;step<2;step++){
    let u=P[0][0],v=P[0][1];
    for(let i=1;i<P.length-1;i++){
      const a=P[i],b=P[i+1],x=a[0],y=a[1];
      a[0]=(u+2*x+b[0])*.25;a[1]=(v+2*y+b[1])*.25;u=x;v=y
    }
  }
}
function bend(P,M,end,n=5){
  const a=P.at(-1);
  for(let j=1;j<n;j++){
    const t=j/n,k=1-t;
    P.push([a[0]*k*k+2*t*k*M[0]+end[0]*t*t,a[1]*k*k+2*t*k*M[1]+end[1]*t*t,mix(a[2],end[2],t)])
  }
}
function cubic(a,b,c,d,t){
  const u=1-t;
  return a*u*u*u+3*b*t*u*u+3*c*t*t*u+d*t*t*t;
}

function movingArm(scene,o,h,f,line,index){
  const L=scene.layout,result=[],gates=scene.gates;
  const pin=p=>{const a=L.point(p);a[1]-=h.hop;return a};
  const total=o.cells.length;
  const wave=2.2+1.3*Math.min(4,total-1);
  const root=[h.x,h.y];
  const extent=s=>f.still?1:1-(1-clamp((f.now-(scene.events[s.c]??-1e5))/215))**3;
  const newShape=(s,t)=>{
    const color=o.previous.get(s.c);
    // Only the arms in the loop are red. The others keep their own color, wherever the head sits.
    let tint=h.tint===red?scene.skin.tones[o.shade]:h.tint;
    if(scene.view.loops.includes(s.c))tint=red;
    else if(color!=null&&!f.still)tint=blend(scene.skin.tones[color],tint,smooth((f.now-o.touch-70-t*.28)/258));
    return {tint,pts:[],loop:tint===red}
  };
  let part,turnAt=null;
  for(let i=0;i<line.length;i++){
    const s=line[i],next=line[i+1],from=s.from<0?root:pin(s.from),to=pin(s.to);
    const span=Math.hypot(to[0]-from[0],to[1]-from[1]);
    if(span<1){turnAt=null;continue}
    const progress=extent(s);
    if(progress<.012){part=null;turnAt=null;continue}
    const ax=(to[0]-from[0])/span,ay=(to[1]-from[1])/span;
    const end=next&&pin(next.to),inJar=h.jar>=0&&s.from===h.jar;
    const cut=end&&Math.abs((end[0]-to[0])*ay-(end[1]-to[1])*ax)>55?Math.min(span*.49,38)*extent(next):0;
    const bendIn=!!turnAt||!!s.branch;
    const start=bendIn?38:gates.has(s.from)?2.9:0;
    // Two tips meet in the last cell of a ring, and nearly touch.
    const len=s.tie?span/2-tipGap:span,finish=len-(s.tie?0:s.loose?15:gates.has(s.to)?2.9:cut);
    const reach=Math.max(0,finish-start)*progress;
    const up=ay<0,side=Math.sign(ax),neck=s.from<0&&span>28;
    const age=f.now-(scene.events[s.c]??-1e5);

    const speed=progress===1?0:Math.sin(pi*progress);
    const w=1+Math.min(4,s.count-1)*.034;
    const sample=d=>{
      const t=d/span,at=s.at+d;
      let r=(4.3-1.3*Math.exp(-(s.after+len-d)/80))*w;
      const swell=(f.now-o.touch-132-at*.32)/84;
      if(!f.still)r*=1+.19*speed+(o.merged?.19:.122)*Math.exp(-swell*swell);
      let v=wave*Math.sin(at/17-f.t/810+o.dna%7);
      if(neck)v*=smooth(d/49);
      if(inJar)v*=smooth((d-43)/29);
      if(cut||s.loose||s.closed)v*=smooth((finish-d)/35);
      if(bendIn)v*=smooth((d-start)/30);
      if(!f.still&&age<670&&age>=0){
        v+=Math.sin(t*pi)*(4.2*speed+5*Math.sin(age*.02-t*1.4)*Math.exp(-age/220))*h.slope;
      }
      let x=from[0]+ax*d,y=from[1]+ay*d;
      if(neck){
        const k=Math.min(1,h.size/.82),r0=(up?6.5:4.4)*k,l=Math.min(span*.4,up?25:20)*k,back=Math.min(span*.45,30);
        x=cubic(from[0]+side*r0,from[0]+side*(r0+l*.96),to[0]-ax*back,to[0],t);
        y=cubic(from[1]+(up?-.35:4.8)*k,from[1]+(up?-1:4.8*k+l*.4),to[1]-ay*back,to[1],t)
      }else if(inJar&&d<43){
        const u=d/43;
        x=from[0]+side*cubic(5,up?14:26,up?21:17,43*Math.abs(ax),u);
        y=from[1]+cubic(-16,-24,ay*29,ay*43,u);v=0;
      }
      return [x-ay*v,y+ax*v,r]
    };
    // (each point remembers its square, for the light)
    const tagged=d=>{const p=sample(d);p[5]=s.c;return p};
    const first=tagged(start),piece=newShape(s,s.at);
    if(!part){
      result.push(part=piece);
      if(s.branch&&s.branch.from!==s.to&&s.from!==h.jar){
        const prev=s.branch.from<0?root:pin(s.branch.from);
        const n=Math.hypot(prev[0]-from[0],prev[1]-from[1])||1;
        const dist=Math.min(n*.43,29);
        part.pts.push(s.branch.stroke||[from[0]+(prev[0]-from[0])*dist/n,from[1]+(prev[1]-from[1])*dist/n,first[2]]);
        turnAt=from
      }
    }
    if(part.loop!==piece.loop||part.tint[0]!==piece.tint[0]){
      const end=part.pts.at(-1);part=piece;part.pts.push(end.slice());result.push(part)
    }
    const P=part.pts;
    if(turnAt&&P.length)bend(P,turnAt,first);
    if(turnAt||!P.length)P.push(first);
    const num=Math.max(1,Math.ceil(reach/(inJar?5.5:8.8)));
    for(let j=1;j<=num;j++)P.push(tagged(start+reach*j/num));
    if(s.loose&&progress>.66){
      const last=P.at(-1);
      let X=last[0],Y=last[1],a=Math.atan2(ay,ax);
      const amount=smooth((progress-.66)/.34);
      const curl=f.still?.5:1.18*Math.sin(f.t/900+index*2.4+o.dna);
      for(let j=1;j<=4;j++){
        a+=amount*curl*.25;
        X+=4.35*amount*Math.cos(a);Y+=4.35*amount*Math.sin(a);
        P.push([X,Y,3.2-j*.22])
      }
    }
    if(s.children.length>1)s.stroke=sample(Math.min(finish,Math.max(start,span-38)));
    turnAt=cut?to:null;
    if(progress<.95){turnAt=null;part=null}
  }
  return result
}
function shortenedOutline(x,w,ink,t){
  const W=23.9;
  const interp=([a,b],[c,d])=>
    [a+t*(c-a),b+t*(d-b)];

  const p=[12,17.6],q=[14,8];
  const r=[W,8],s=[W,-6];

  const a=interp(p,q),b=interp(q,r);
  const c=interp(r,s),d=interp(a,b);
  const e=interp(b,c),f=interp(d,e);

  const dx=e[0]-f[0],dy=e[1]-f[1];
  const k=w*.5/Math.hypot(dx,dy);

  x.save();
  x.lineCap='butt';
  x.lineWidth=2*w;
  x.strokeStyle=ink;
  x.fillStyle=ink;

  for(const sign of [-1,1]){
    x.beginPath();
    x.moveTo(sign*f[0],f[1]);
    x.bezierCurveTo(
      sign*e[0],e[1],
      sign*c[0],c[1],
      sign*W,-6
    );
    x.stroke();

    x.beginPath();
    x.arc(
      sign*(f[0]-dy*k),
      f[1]+dx*k,
      w*.5,0,Math.PI*2
    );
    x.fill();
  }
  x.restore();
}

// Join the bottom edges of the live arm rails, turning into the last foot
// when it is still visible. Follow the same inset as the arm's highlight.
function blendRoots(h,b){
  const [up,down]=h.roots,tail=h.short?h.foot:down;
  if(!up||!down||!tail||!h.full)return;
  const side=Math.sign(down[1][0]-up[1][0]),k=h.size/.82;
  if(!side||side*(up[1][0]-h.x)>0||side*(down[1][0]-h.x)<0)return;
  function join(path,g,dx=0,dy=0){
    const mid=(p,sign)=>{
      const at=([x,y,r,u,v])=>[x+dx+sign*u*(r+g),y+dy+sign*v*(r+g)];
      const [a,b]=at(p[1]),[c,d]=at(p[2]);
      return [(a+c)/2,(b+d)/2,a-c,b-d]
    };
    const [a,y,u,v]=mid(up,side),[c,d,m,n]=mid(tail,-side);
    const reach=Math.hypot(c-a,d-y)*(h.short?.52:.34);
    const l=reach/(Math.hypot(u,v)||1),r=reach/(Math.hypot(m,n)||1);
    const curve=new Path2D();
    const p=[a,y],q=[c,d],s=[a+u*l,y+v*l],t=[c+m*r,d+n*r];
    curve.moveTo(...(side>0?q:p));
    if(side>0)curve.bezierCurveTo(...t,...s,...p);
    else curve.bezierCurveTo(...s,...t,...q);
    const left=side>0?up:tail,right=side>0?tail:up;
    curve.lineTo(left[1][0],left[1][1]);curve.lineTo(h.x,h.y-6*k);
    curve.lineTo(right[1][0],right[1][1]);curve.closePath();
    const [X,Y,U,V]=mid(down,side),e=5*k/(Math.hypot(U,V)||1);
    const high=h.y-5.7*k,bend=h.x+side*(8.5*k+Math.max(0,g)*.84);
    const start=[h.x+side*(12*k+Math.max(0,g)*.86),high],end=[X,Y];
    curve.moveTo(...(side>0?start:end));
    if(side>0)curve.bezierCurveTo(bend,h.y-.6*k,X+U*e,Y+V*e,...end);
    else curve.bezierCurveTo(X+U*e,Y+V*e,bend,h.y-.6*k,...start);
    curve.lineTo(h.x,h.y);curve.closePath();path.addPath(curve);
    return curve
  }
  join(b.edge,b.armInk);join(b.shade,0);h.sweep=join(b.light,-1.48,-.84,-1.33)
}
function coat(x,layers){
  for(const b of layers){x.fillStyle=b.tint[1];x.fill(b.shade)}
  for(const b of layers){x.fillStyle=b.tint[0];x.fill(b.light)}
  for(const b of layers){x.fillStyle=b.tint[3];x.fill(b.dots)}
}
function outline(x,layers,ink){
  x.fillStyle=ink;
  for(const b of layers)x.fill(b.edge)
}
function removing(L,old,now,tone){
  const [cx,cy]=L.center(old.c),[u,v]=L.point(L.b.edges[old.c][old.v][0]);
  const k=1-smooth((now-old.at)/old.duration);
  const body=layer(),P=[];
  for(let i=-7;i<=7;i++){
    const t=i/7;
    P.push([cx+(u-cx)*k*t,cy+(v-cy)*k*t-(1-t*t)*Math.sin(pi*k)*9,(3.7-.64*Math.abs(t))*Math.sqrt(k)])
  }
  body.tint=tone;skin(body,P);return body;
}

export function paintCast(x,scene,f){
  const L=scene.layout,layers=[],heads=[];
  scene.inside=new Map();
  // Where the arms are that a light meets, as they are drawn now: runs of [x, y, half its width] by square.
  const ways=new Set((scene.view.flies||[]).flatMap(f=>f.route));scene.mids=new Map();
  const note=pts=>{
    let run=null,was=-1;
    pts.forEach((p,i)=>{
      const c=p[5]??was;
      if(c!==was){
        if(run)run.push(p);
        run=ways.has(c)?[pts[Math.max(0,i-1)]]:null;was=c;
        if(run)scene.mids.set(c,[...scene.mids.get(c)||[],run])
      }
      if(run)run.push(p)
    })
  };
  scene.gates??=new Set(L.b.holes.flat());
  const ink=f.ink=f.night?'#130a1d':'#2a1636',cast=f.night?'rgba(6,2,14,.24)':'rgba(58,22,74,.12)';
  for(const a of scene.old){
    if(f.now-a.at<a.duration-4)layers.push(removing(L,a,f.now,scene.skin.tones[a.shade]))
  }
  for(const o of scene.cast){
    const h=choosePose(scene,o,f);
    o.pose=h;h.roots=[];
    if(scene.view.loops.includes(o.anchor))h.tint=red;
    const body=layer(h.armInk);body.tint=h.tint;
    const start=layers.length;
    h.tree.lines.forEach((line,num)=>{
      for(const {tint,pts,loop} of movingArm(scene,o,h,f,line,num)){
        if(pts.length<2)continue;
        relax(pts);if(ways.size)note(pts);
        const target=tint===h.tint?body:layer(h.armInk);
        target.tint=tint;target.loop=loop;
        if(target!==body)layers.push(target);
        skin(target,pts);
        if(h.tree.tips>=7&&pts.length>=4&&Math.hypot(pts[0][0]-h.x,pts[0][1]-h.y)<12)
          h.roots[+(pts[1][1]>h.y)]=pts
      }
    });
    if(h.jar<0){feet(body,h,o,f);if(h.short<2)blendRoots(h,body);h.body=body}
    layers.push(body);
    if(h.jar>=0)scene.inside.set(h.jar,{h,inside:o.inside,layers:layers.slice(start)});
    heads.push(h)
  }
  for(const g of scene.ghosts){
    const k=1-smooth((f.now-g.at)/185);
    if(k<.07)continue;
    const a=g.pose;
    heads.push({...a,body:null,sx:a.sx*k,sy:a.sy*k,sc:a.sc*k,faceY:a.faceY+(1-k)*8,happy:true})
  }
  x.save();x.lineJoin=x.lineCap='round';
  const shade=new Path2D();
  for(const layer of layers)shade.addPath(layer.edge);
  // Cast one silhouette so the head cannot darken the shadow of its arms.
  const silhouette=new Path2D(shade);
  for(const h of heads)castHead(silhouette,h);
  x.save();x.translate(1.5,4.8);x.fillStyle=cast;x.fill(silhouette);x.restore();
  for(const b of layers)if(b.loop){
    x.lineWidth=7;x.strokeStyle=f.night?'#ff8499':'#ffb9ba';x.stroke(b.edge)
  }
  outline(x,layers,ink);
  for(const h of heads)behind(x,h);
  // A red ring stays whole where another arm leaves it: its red goes on last.
  coat(x,layers.filter(b=>!b.loop));coat(x,layers.filter(b=>b.loop));
  for(const p of scene.gates){
    if(!scene.view.at[p]?.arms.length)continue;
    const [u,v]=L.point(p);
    x.save();x.clip(shade);x.translate(u,v);x.scale(1,.904);
    const faded=x.createRadialGradient(0,0,0,0,0,23.55);
    for(const [at,a] of [[0,.96],[.25,.9],[.7,.42],[1,0]])faded.addColorStop(at,'rgba(23,10,44,'+a+')');
    x.fillStyle=faded;x.fillRect(-24,-24,48,48);x.restore()
  }
  for(const h of heads){
    if(h.body&&h.full&&h.size>.12){
      x.save();x.clip(h.body.shade);
      const m=h.size*(h.short<2?.56:.61);
      x.save();if(h.sweep)x.clip(h.sweep);
      x.fillStyle=h.tint[0];
      x.beginPath();x.ellipse(h.x,h.y+4*h.size,16.3*m,6.9*m,0,0,turn);x.fill();x.restore();
      x.translate(h.x,h.faceY);x.rotate(h.angle);x.scale(h.sx,h.sy);
      const line=blend([h.tint[1]],[h.ink],.22)[0];
      shortenedOutline(x,hatInk*.76,line,.185);x.restore()
    }
    portrait(x,h)
  }
  x.restore()
}

// Colored arms run over the rim, behind the front face of the glass, and
// under the lid. A resident's face is free to blink and look through the jar.
export function jars(x,school,night,now,still){
  const L=school.layout,f=+night,paint=school.skin.draw;
  for(const j of school.view.jars){
    const home=school.inside.get(j.p),[x0,y0]=L.point(j.p);
    const age=now-(school.jarBeats.get(j.p)??-1e5),q=still?1:clamp(age/380);
    const settle=Math.sin(pi*q)*(1-q*.6);
    const size=j.left<=0?.8924:j.left===4?.952:j.left===3?.943:.92;
    x.save();x.translate(x0,y0);
    const no=!still&&school.refused?.[0]===j.p?clamp((now-school.refused[1])/420):1;
    if(no<1){const u=(1-no)*Math.sin(no*8.94);x.translate(u*3.4,22);x.rotate(u*.1);x.translate(0,-22)}
    x.scale(size,size);
    if(!home){
      x.rotate((j.p%2?1:-1)*Math.sin(2*pi*q)*settle*(j.bad?.16:.054));
      x.scale(1+.064*settle,1-.04*settle);
      // In trouble: an X on empty pink glass, or a red jar with the scoops nobody can eat.
      if(j.bad)x.drawImage(school.skin.spoiled,(j.count===0||j.left<0?0:j.left)*224,f*224,224,224,-112/3,-112/3,224/3,224/3);
      else paint(x,'j'+f+j.count+j.left);
    }else{
      const {h,layers}=home;
      x.save();
      x.beginPath();x.roundRect(-16.9,-15.3,33.8,40.8,[13,13,7,7]);x.clip();
      x.fillStyle=h.tint[1];x.fillRect(-17,-16,34,43);
      x.fillStyle=h.tint[0];x.beginPath();x.ellipse(-5,1,18,27,.1,0,turn);x.fill();
      x.translate(0,6.8);x.scale(.76,.94);markings(x,h);features(x,h);
      x.restore();
      paint(x,'jar'+f+j.count+'1');
      x.save();x.beginPath();x.rect(-32,-29,64,55);x.rect(-14,-16.2,28,43);x.clip('evenodd');
      x.scale(1/size,1/size);x.translate(-x0,-y0);
      outline(x,layers,h.ink);coat(x,layers);x.restore();
      const bias=L.b.corners[j.p].reduce((sum,[c,v])=>school.values[c]===v?sum+Math.sign(L.center(c)[0]-x0):sum,0);
      const entered=still?1:clamp((now-home.inside-190)/249);
      x.translate(0,-Math.sin(entered*pi)*4.4-settle*3);
      if(bias<0)x.scale(-1,1);
      paint(x,'jar'+f+j.count+'2')
    }
    x.restore()
  }
}

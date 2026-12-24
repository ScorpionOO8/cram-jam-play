// The public board supplies only the marks the player has made. A connected
// set of arms keeps its own character as it grows, splits and meets others.
import {paintCast,tipGap} from './tentacles.js?v=285';

const ago=-100000,noCuts=new Set();
const clamp=x=>Math.min(1,Math.max(0,x));


function links(B,V,cells){
  const map=new Map();
  function add(a,b,c){
    if(!map.has(a))map.set(a,[]);
    map.get(a).push({c,p:b});
  }
  for(const c of cells){
    const [a,b]=B.edges[c][V[c]];
    add(a,b,c);add(b,a,c)
  }
  for(const [a,b] of B.holes)if(map.has(a)&&map.has(b)){add(a,b,-1);add(b,a,-1)}
  return map;
}

// The cells that close a group's rings: of every ring the one filled last (order: later is larger). The group reaches for it
// from both sides, and the two tips stop short of each other in the middle of it, as in the game.
function closers(B,V,cells,order){
  const up=new Map(),find=p=>{while(up.has(p))p=up.get(p);return p};
  const join=(p,q)=>{p=find(p);q=find(q);if(p===q)return false;up.set(p,q);return true};
  for(const [p,q] of B.holes)join(p,q);
  const at=c=>order[c]??-1;
  const last=cells.slice().sort((a,b)=>at(a)-at(b)||a-b).filter(c=>!join(...B.edges[c][V[c]]));
  return new Set(last.length<cells.length?last:[])
}

// A position near all the branch tips, with the previous head winning ties. Never on a cell that closes a ring.
// A burrow connects the two mouths but takes no physical space.
function center(B,V,cells,map,was,cuts){
  let score=Infinity,cell=was;
  for(const c of cells){
    if(cuts.has(c))continue;
    const route=B.edges[c][V[c]].slice();
    const depth=new Map(route.map(p=>[p,0]));
    for(const p of route)for(const {p:q,c:k} of map.get(p)){
      if(cuts.has(k))continue;
      const d=depth.get(p)+(k>=0?1:0);
      if((depth.get(q)??Infinity)>d){depth.set(q,d);route.push(q)}
    }
    const a=[...depth.values()];
    const cost=Math.max(...a)*4096+a.reduce((x,y)=>x+y,0)+(c===was?0:.5);
    if(cost<score){score=cost;cell=c}
  }
  return cell;
}

// Trace from the neck outwards. Each cell is drawn once, with two halves at
// the neck. Continue the main stroke around turns, and blend branches into it.
function trace(B,V,map,anchor,home,cuts){
  const used=new Set(),seen=new Set(),lines=[],gates=new Set(B.holes.flat());
  let tips=0;
  const next=(to,c,from,at)=>{
    const tie=from>=0&&cuts.has(c);
    if(c>=0&&!tie)used.add(c);
    const length=c<0?0:tie?Math.SQRT1_2*100-tipGap:from<0?Math.SQRT1_2*100:Math.SQRT2*100;
    const s={c,from,to,at,length,children:[],count:1,after:0};
    // Half of a ring's last cell: the other half comes from its far corner.
    if(tie){tips++;s.closed=s.tie=true;return s}
    if(seen.has(to)){s.closed=true;return s}
    seen.add(to);
    for(const link of map.get(to)){
      if(link.c<0?seen.has(link.p):used.has(link.c))continue;
      const child=next(link.p,link.c,to,at+length);
      s.children.push(child);
    }
    if(!s.children.length){
      s.loose=!gates.has(to)&&!B.jars.some(j=>j.p===to);tips++;
    }else{
      s.children.sort((a,b)=>b.after+b.length-a.after-a.length);
      s.count=s.children.reduce((sum,ch)=>sum+ch.count,0);
      s.after=s.children[0].length+s.children[0].after;
    }
    return s;
  };
  const follow=(s,line)=>{
    if(!line||s.c<0)line=[];
    if(s.c>=0){
      if(!line.length)lines.push(line);
      line.push(s)
    }
    s.children.forEach((child,i)=>{
      if(i&&s.c>=0&&child.c>=0)child.branch=s;
      follow(child,i?null:line)
    })
  };
  if(home>=0){
    seen.add(home);
    for(const {p,c} of map.get(home))if(c>=0&&!used.has(c))follow(next(p,c,home,0))
  }else{
    used.add(anchor);
    const ends=B.edges[anchor][V[anchor]];
    // In a loop, the second half of the center cell still needs its stroke.
    for(const p of ends)follow(next(p,anchor,-1,0))
  }
  return {lines,tips};
}

function role(seed,c,used){
  const hash=(Math.imul(c+1,2654435761)^Math.imul(seed,40503))>>>0;
  if(hash%211===7)return 63;
  // Use the same family of faces and outfits for everyone playing this date.
  let first;
  for(let i=0;i<7;i++){
    const roll=((hash>>>(3*i))^Math.imul(hash,i+3))>>>0;
    const n=i<4?(seed*11+roll%16)%63:roll%63;
    if(!i)first=n;
    if(!used.has(n))return n
  }
  return first;
}
// Light and octopus never share a color: the yellow light finds no yellow octopus on its way.
const sameTone=[[0,2],[5,8],[1]];
function chooseTone(B,V,c,phase,neighbors,banned=[]){
  const col=c%B.w,row=Math.floor(c/B.w);
  const base=(col+row+(V[c]===2?1:0))%2*5;
  let best=base,rank=Infinity;
  for(let i=0;i<5;i++){
    if(banned.includes(base+i))continue;
    let cost=(phase+2*i)%5;
    for(const who of neighbors)if(who.shade===base+i){
      const close=who.cells.some(p=>Math.abs(p%B.w-col)<=3&&Math.abs(Math.floor(p/B.w)-row)<=3);
      cost+=close?24:6
    }
    if(cost<rank){best=base+i;rank=cost}
  }
  return best;
}

export class School {
  constructor(layout,skin){
    this.layout=layout;this.skin=skin;this.b=layout.b;
    this.cast=[];this.owners=[];this.values=this.b.empty();
    this.old=[];this.ghosts=[];this.events=[];this.jarBeats=new Map();
    this.look=null;this.from=0;this.clock=0;this.time=0;this.last=ago;this.win=ago;this.hold=0;this.crowd=new Map();this.lights=[];
  }
  update(state,view,now,animate,order){
    const B=this.b,V=state.values,prev=this.values;
    const changes=B.cells.filter(c=>prev[c]!==V[c]);
    this.view=view;
    if(!changes.length){
      if(!animate)this.rest();
      return
    }
    const born=animate?now:ago;
    this.last=born;this.win=view.won?born:ago;
    const recent=state.last>=0?state.last:changes[0],times=view.loops.length?order?.()||[]:[];
    this.look={c:recent};this.from=recent;
    const touched=new Set(changes);
    let delay=0;
    for(const c of changes){
      const was=this.owners[c],out=prev[c]&&was;
      if(animate&&out)this.old.push({c,v:prev[c],shade:was.shade,at:now,duration:V[c]?94:175});
      if(V[c])this.events[c]=born+(out?85:0)+Math.min(6,delay++)*32;
      else this.events[c]=ago;
    }

    const groups=view.groups.filter(g=>g.arms.length).map(g=>g.arms.slice().sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]);
    const pairs=[];
    for(const cells of groups){
      const overlaps=new Map();
      for(const c of cells){
        const other=this.owners[c];
        if(!other||touched.has(c))continue;
        overlaps.set(other,(overlaps.get(other)||0)+1)
      }
      for(const [who,num] of overlaps)pairs.push({cells,who,num})
    }
    pairs.sort((a,b)=>b.num-a.num);
    const inherited=new Map(),taken=new Set();
    for(const {cells,who} of pairs)if(!inherited.has(cells)&&!taken.has(who)){
      inherited.set(cells,who);taken.add(who)
    }
    const used=new Set(this.cast.map(o=>o.type));
    // Nobody climbs into a finished jar during play. On the win each one whose head reaches a jar goes in as its hop comes down.
    const homes=new Set(view.won?view.jars.filter(j=>j.count>0).map(j=>j.p):[]);
    const cast=[],owners=[];
    for(const cells of groups){
      const old=inherited.get(cells),c=cells.find(n=>touched.has(n))??cells[0];
      const dna=old?.dna??((Math.imul(c,2654435761)>>>0)%997);
      const type=old?.type??role(B.artSeed||1,c,used);
      const banned=(view.flies||[]).flatMap((f,i)=>f.route.some(n=>cells.includes(n))?sameTone[i]||[]:[]);
      const shade=old&&!banned.includes(old.shade)?old.shade:chooseTone(B,V,c,dna,[...taken,...cast.filter(o=>o.fresh)].filter(o=>o!==old),banned);
      const map=links(B,V,cells),loop=cells.some(id=>view.loops.includes(id));
      const cuts=loop?closers(B,V,cells,times):noCuts,cut=[...cuts].sort().join();
      const anchor=center(B,V,cells,map,old?.anchor??c,cuts);
      const pair=B.edges[anchor][V[anchor]];
      const jar=loop?-1:pair.includes(old?.jar)&&homes.has(old.jar)?old.jar:pair.slice().reverse().find(p=>homes.has(p))??-1;
      const changed=!old||old.shade!==shade||cells.length!==old.cells.length||cells.some((n,i)=>n!==old.cells[i]);
      const moving=old&&(old.anchor!==anchor||old.jar!==jar||old.cut!==cut);
      const top=changed||moving?trace(B,V,map,anchor,jar,cuts):old.top;
      const tree=jar<0?top:changed||moving?trace(B,V,map,anchor,-1,cuts):old.tree;
      const touch=changed?born:old.touch;
      const first=old?.first??(born<0?ago:Math.max(now,this.events[c]||0));
      const o={cells,dna,type,shade,anchor,top,tree,first,touch,loop,jar,cut,fresh:!old,
        pose:old?.pose,mask:old?.mask||0,gaze:old?.gaze||[0,0],
        inside:jar>=0&&old?.jar===jar?old.inside:ago,arrives:jar>=0&&old?.jar!==jar,
        change:changed?c:old.change,merged:changed?pairs.filter(p=>p.cells===cells).length>1:old.merged,
        previous:changed?new Map():old.previous,
        lean:old?.lean,legs:old?.legs};
      // The head can glide only through a shared corner. For a distant split
      // it buds locally so a neck can never stretch across unrelated squares.
      if(old&&old.anchor!==anchor&&old.pose&&animate&&old.jar<0){
        const joint=B.edges[old.anchor][prev[old.anchor]].find(a=>pair.includes(a));
        if(joint!=null&&cells.includes(old.anchor))o.trip={start:now,c:old.anchor,via:joint,tree:trace(B,V,map,old.anchor,-1,cuts)};
        else o.reappear=now
      }else if(old&&old.anchor===anchor){o.trip=old.trip;o.reappear=old.reappear}
      for(const id of cells){
        if(changed&&animate&&this.owners[id]&&prev[id]===V[id]&&this.owners[id].shade!==shade)
          o.previous.set(id,this.owners[id].shade);
        owners[id]=o
      }
      used.add(type);cast.push(o)
    }
    if(animate){
      for(const o of this.cast)if(!taken.has(o)&&o.pose&&o.pose.full&&o.jar<0){
        this.ghosts.push({pose:o.pose,at:now,c:o.anchor,v:prev[o.anchor]})
      }
      for(const j of view.jars)if(B.corners[j.p].some(([c])=>touched.has(c)))this.jarBeats.set(j.p,now)
    }
    this.cast=cast;this.owners=owners;this.values=V.slice();
    this.gather(view);
    for(const o of cast)if(o.arrives)o.inside=born+this.ripple(o.anchor)+258;
    if(!animate)this.rest();
  }
  // The win runs out from the last square, one octopus after another. (hold: the light reaches its flower first.)
  ripple(c){return (this.crowd.get(c)??this.away(c))+60+this.hold}
  away(c){
    const w=this.b.w,a=this.from;
    return Math.hypot(c%w-a%w,Math.floor(c/w)-Math.floor(a/w))*85
  }
  // On a win everybody a light touches hops at the same moment, and the light goes up and down with them as one piece.
  gather(view){
    this.crowd=new Map();this.lights=[];if(!view.won)return;
    const sets=(view.flies||[]).map(f=>new Set(f.route.map(c=>this.owners[c]).filter(Boolean)));
    for(let i=0;i<sets.length;i++)for(let j=0;j<i;j++)if([...sets[i]].some(o=>sets[j].has(o))){for(const o of sets[j])sets[i].add(o);sets[j]=sets[i]}
    this.lights=sets.map(s=>{const d=Math.min(...[...s].map(o=>this.away(o.anchor)));for(const o of s)this.crowd.set(o.anchor,d);return d})
  }
  // How high light i is now.
  lift(i,now){
    const q=(now-this.win-(this.lights[i]??0)-60-this.hold)/430;
    return this.view?.won&&q>0&&q<1?Math.sin(q*Math.PI)*7.5:0
  }
  // How long the win takes to play, in ms: the last hop, or the last octopus settling in its jar.
  get finale(){return this.cast.reduce((ms,o)=>Math.max(ms,this.ripple(o.anchor)+(o.jar>=0?258+440:430)),0)}
  rest(){
    this.last=this.win=ago;this.events=[];this.old=[];this.ghosts=[];this.jarBeats.clear();
    for(const a of this.cast){
      a.first=a.touch=a.inside=a.reappear=ago;
      a.trip=a.legs=null;
      a.previous.clear();
    }
  }
  paint(x,now,still,night){
    const dt=still?0:Math.max(0,Math.min(75,now-this.time));this.time=now;
    const age=now-this.last;
    this.clock+=dt*(.52+clamp((3000-age)/1600)*.48);
    this.old=this.old.filter(g=>now<g.at+g.duration);
    this.ghosts=this.ghosts.filter(g=>now<g.at+185);
    const target=this.layout.selected||this.look;
    const attention=target&& (this.layout.selected||age<1750)?
      (target.pin==null?this.layout.center(target.c):this.layout.point(target.pin)):null;
    paintCast(x,this,{now,still,night,dt,t:still?0:this.clock,age,attention});
    return age<950;
  }
}

// Cram Jam Daily. Each open square joins one diagonal pair of corners.
// All game state and hints live on the player's device.
export function makeBoard(spec, frame) {
  const w=spec.width || 5, mask=frame.mask, h=mask.length/w, stride=w+1;
  const corners=Array.from({length:stride*(h+1)},()=>[]);
  const cells=[],edges=[];
  for(let c=0;c<mask.length;c++) {
    if(mask[c]!=='1') continue;
    const a=c+Math.floor(c/w);
    edges[c]=[null,[a,a+stride+1],[a+1,a+stride]];
    cells.push(c);
    for(const v of [1,2]) for(const p of edges[c][v]) corners[p].push([c,v]);
  }
  const jars=Array.from(spec.jars,(v,p)=>v==='.' ? null : {p,count:Number(v),around:corners[p]}).filter(Boolean);
  const points=corners.map((_,p)=>p).filter(p=>corners[p].length);
  const board={...spec,...frame,w,h,stride,corners,cells,edges,jars,points,
    tags:spec.tags||[],hearts:spec.hearts||[],holes:spec.holes||[],flies:spec.flies||[],clouds:(spec.clouds||[]).flat()};
  board.empty=()=>Array(mask.length).fill(0);
  return board;
}

// Doors face into the board, beginning at the top edge and going clockwise.
export const step=[[0,1],[-1,0],[0,-1],[1,0]];
export function doorPoint(board,door,offset=0) {
  const n=door>>2,[dx,dy]=step[door&3];
  return [n%board.w+.5-dx*(.5+offset),Math.floor(n/board.w)+.5-dy*(.5+offset)];
}
function beam(board,values,door) {
  const route=[];
  let n=door>>2, d=door&3;
  for(let limit=board.cells.length*2+2;limit--;){
    if(!values[n])return {route,next:n,exit:null};
    const cx=n%board.w,cy=Math.floor(n/board.w);
    route.push(n);
    d=values[n]===1 ? 3-d : d^1;
    const x=cx+step[d][0],y=cy+step[d][1],m=y*board.w+x;
    if(x<0||x>=board.w||board.mask[m]!=='1')return {route,exit:4*n+(d+2)%4};
    n=m;
  }
  return {route,exit:-1};
}

// Use a graph that includes burrow links. Burrows join corners for free,
// so only drawn squares contribute to the length on a name tag.
function network(B,V) {
  const groups=[],at=[],links=B.corners.map(()=>[]);
  const join=(p,q,c)=>{links[p].push([q,c]);links[q].push([p,c])};
  for(const [p,q] of B.holes) join(p,q,-1);
  for(const c of B.cells) if(V[c]) join(...B.edges[c][V[c]],c);
  for(const p of B.points){
    if(at[p])continue;
    const g={vertices:[p],arms:[],burrows:0,id:p};
    groups.push(g);at[p]=g;
    for(const a of g.vertices)for(const [b,c] of links[a]){
      if(a<b){if(c<0)g.burrows++;else g.arms.push(c)}
      if(!at[b]){at[b]=g;g.vertices.push(b)}
    }
  }
  const loops=[];
  for(const g of groups){
    if(g.arms.length+g.burrows<g.vertices.length)continue;
    // An edge forms a loop exactly when its ends are connected without it.
    for(const c of g.arms){
      const [start,end]=B.edges[c][V[c]],seen=new Set([start]);
      for(const p of seen)for(const [q,k] of links[p])if(k!==c)seen.add(q);
      if(seen.has(end))loops.push(c);
    }
  }
  return {groups,at,loops};
}

export function readBoard(B,V) {
  const {groups,at,loops}=network(B,V);
  const complete=B.cells.every(c=>V[c]);
  const problems=[];
  if(loops.length)problems.push({why:'loop',cells:loops});
  const jars=B.jars.map(({p,count,around})=>{
    const free=around.filter(([c])=>!V[c]);
    const left=count-around.filter(([c,v])=>V[c]===v).length;
    const bad=left<0||(!B.calm&&left>free.length);
    if(bad)problems.push({why:'jar',pin:p});
    const fill=free.length&&(left===0||left===free.length) ? free.map(([c,v])=>[c,left?v:3-v]) : [];
    return {p,count,left,bad,free,fill};
  });
  // Reachability is an upper bound while squares remain empty.
  const cache=new Map();
  function potential(g){
    if(cache.has(g))return cache.get(g);
    const seen=new Set([g]),arms=new Set();
    for(const u of seen){
      for(const c of u.arms)arms.add(c);
      for(const p of u.vertices)for(const [c,v] of B.corners[p]){
        if(V[c])continue;
        arms.add(c);
        for(const q of B.edges[c][v])seen.add(at[q]);
      }
    }
    const result={seen,max:arms.size};cache.set(g,result);return result;
  }
  const hearts=B.hearts.map(([p,q])=>{
    if(at[p]===at[q])return 'done';
    if(potential(at[p]).seen.has(at[q]))return '';
    problems.push({why:'hearts',pin:p});return 'bad';
  });
  const clouds=B.clouds.map(p=>{
    const others=B.clouds.filter(q=>q!==p);
    if(others.some(q=>at[p]===at[q])){problems.push({why:'clouds',pin:p});return 'bad'}
    return others.some(q=>potential(at[p]).seen.has(at[q]))?'':'done';
  });
  const tags=B.tags.map(([p,n])=>{
    const have=at[p].arms.length,bad=have>n||potential(at[p]).max<n;
    if(bad)problems.push({why:'tags',pin:p});
    return {have,state:bad?'bad':have===n?'done':''};
  });
  const flies=B.flies.map(([a,b],i)=>{
    const f=beam(B,V,a),lit=f.exit===b,bad=f.exit!==null&&!lit;
    if(bad)problems.push({why:'flies',cells:f.route,fly:i});
    return {...f,lit,bad};
  });
  return {jars,groups,at,loops,hearts,clouds,tags,flies,complete,problems,won:complete&&!problems.length};
}

export function bestJar(view){
  let best=null;
  for(const jar of view.jars)if(jar.fill.length>(best?.fill.length||0))best=jar;
  return best;
}

// Find moves by applying the rules to the *current* board, even on a replay.
// Checking a direction never writes to the player's board.
function probe(B,V,view) {
  let candidate=null;
  const focus=new Set(view.flies.map(f=>f.next));
  for(const c of B.cells){
    if(V[c])continue;
    const outcomes=[null];
    for(const v of [1,2]){
      const t=V.slice();t[c]=v;outcomes[v]=readBoard(B,t);
    }
    if(outcomes[1].problems.length&&outcomes[2].problems.length)return {dead:true};
    for(const v of [1,2])if(outcomes[v].problems.length)
      return {c,v:3-v,why:outcomes[v].problems[0].why,pin:outcomes[v].problems[0].pin,other:outcomes[v]};
    const score=(focus.has(c)?2:0)+outcomes.slice(1).reduce((s,o)=>s+o.jars.reduce((n,j)=>n+j.fill.length,0),0);
    if(!candidate||candidate.score<score)candidate={c,score};
  }
  return candidate;
}

export function solve(B,initial=B.empty()) {
  const V=initial.slice();
  while(true) {
    const r=readBoard(B,V);
    if(r.problems.length)return null;
    if(r.won)return V;
    const jar=bestJar(r);
    if(jar){for(const [c,v] of jar.fill)V[c]=v;continue}
    const choice=probe(B,V,r);
    if(!choice||choice.dead)return null;
    if(choice.v){V[choice.c]=choice.v;continue}
    V[choice.c]=1;
    const first=solve(B,V);
    if(first)return first;
    V[choice.c]=2;
  }
}

// The game's words. Jam is counted in scoops, everywhere.
export const many=(n,word)=>n+' '+word+(n===1?'':'s');
export const scoops=n=>many(n,'scoop');
export const jamFor=(left,open)=>scoops(left)+' for '+many(open,'square');
// What a tap on this jar would do.
export const jarGo=j=>j.left>0?jamFor(j.left,j.free.length)+'. Tap the jar!':
  (j.count===0?'No jam here':'No jam left here')+'. Tap the jar to turn its squares away!';
// Why it turned a tap down.
export function jarWhy(j){
  if(j.left<0)return jarOver(j);
  if(j.bad)return jarLeft(j);
  return j.fill.length||!j.free.length?'':'Not yet! Only '+jamFor(j.left,j.free.length)+'.'
}
export const jarOver=j=>j.count===0?'Oh no, there’s no jam here!':'Oh no, there’s not enough jam here!';
export const jarLeft=j=>'Uh oh, leftovers! '+(j.free.length?jamFor(j.left,j.free.length)+'.':scoops(j.left)+' and no squares left.');
// Does this loop go in at one burrow and out at its match?
export function tunnel(B,V,loop){
  const at=p=>loop.some(c=>B.edges[c][V[c]].includes(p));
  return B.holes.some(([a,b])=>at(a)&&at(b))
}

// The game's hint lines. A hint names a jar to tap (pin), or one square (c) and which way it goes (v): an empty one gets dots, a
// wrong one is rose. squares: what it tints. rings and doors: the pieces it talks about. Each line says why, then what to tap.
const touches=(B,c,p)=>B.edges[c][1].includes(p)||B.edges[c][2].includes(p);
export function hintFor(B,V,answer) {
  const view=readBoard(B,V),wrong=B.cells.filter(c=>V[c]&&V[c]!==answer[c]);
  if(wrong.length){
    // A square that's wrong: name the trouble it shows, if it shows any. A tap turns \ to /, and two turn / to \.
    const fix=(c,text,rings=[])=>({c,v:answer[c],wrong:true,squares:[c],rings,
      text:text+(V[c]===1?' Tap the marked square.':' Tap the marked square twice.')});
    const looped=wrong.find(c=>view.loops.includes(c));
    if(looped!=null)return fix(looped,'This octopus made a loop!',tunnel(B,V,view.loops)?B.holes.flat().filter(p=>view.loops.some(c=>B.edges[c][V[c]].includes(p))):[]);
    for(const over of [true,false])for(const j of view.jars){
      if(!j.bad||j.left<0!==over)continue;
      const c=wrong.find(c=>over?B.edges[c][V[c]].includes(j.p):touches(B,c,j.p)&&!B.edges[c][V[c]].includes(j.p));
      if(c==null)continue;
      const eating=j.count-j.left;
      return fix(c,over?(j.count===0?'There’s no jam here!':'Only '+scoops(j.count)+' for '+many(eating,'square')+'!'):
        j.free.length?scoops(j.left)+' for only '+many(j.free.length,'square')+'!':scoops(j.left)+' left in this jar!',[j.p])
    }
    // The pieces: a square whose flip brings one right again comes first.
    const red=w=>['clouds','tags','hearts','flies'].flatMap(k=>w[k].flatMap((o,i)=>(o.state??o)==='bad'||o.bad?[k+i]:[])),was=red(view);
    for(const c of was.length?wrong:[]){
      const other=V.slice();other[c]=answer[c];
      const then=red(readBoard(B,other)),list=was.filter(k=>!then.includes(k)),kind=list[0]?.replace(/\d+$/,'');
      if(!kind)continue;
      const i=+list[0].slice(kind.length);
      if(kind==='clouds')return fix(c,'Two grumps are sharing an octopus!',list.filter(k=>k.startsWith(kind)).map(k=>B.clouds[+k.slice(kind.length)]));
      if(kind==='tags')return fix(c,'This octopus is too '+(view.tags[i].have>B.tags[i][1]?'big':'small')+' for its tag!',[B.tags[i][0]]);
      if(kind==='hearts')return fix(c,'These sweethearts can’t meet!',B.hearts[i]);
      return {...fix(c,'This light is heading the wrong way!'),doors:B.flies[i]}
    }
    return fix(wrong[0],'This looks fine now, but it won’t work out later.')
  }
  // A jar that can finish: several squares take one tap on the jar, a single one gets the dots.
  const j=bestJar(view);
  if(j&&j.fill.length>1)return {pin:j.p,squares:j.fill.map(([c])=>c),rings:[j.p],text:jarGo(j)};
  const lead=(c,text,more={})=>({c,v:answer[c],squares:[c],...more,text});
  if(j?.fill.length)return lead(j.fill[0][0],j.left?jamFor(1,1)+'. Follow the dots to the jar!':
    (j.count===0?'There’s no jam here.':'No jam left in this jar.')+' Follow the dots away from it!',{rings:[j.p]});
  const q=probe(B,V,view);
  if(!q)return null;
  if(!q.v){
    // Nothing breaks a rule at once. Follow each light back from its flower, then look for two tags that must stay apart.
    for(const doors of B.flies){
      const [from,flower]=doors,c=beam(B,V,flower).next;
      if(c==null)continue;
      const other=V.slice();other[c]=3-answer[c];
      const {exit}=beam(B,other,flower);
      if(exit!==null&&exit!==from)return lead(c,beam(B,V,from).next===c?'The light must bounce off the dotted square to reach its flower!':
        'Trace the light back from its flower. It must bounce off the dotted square!',{doors})
    }
    for(const c of B.cells){
      if(V[c]||B.tags.length<2)continue;
      const other=V.slice();other[c]=3-answer[c];
      const {at}=readBoard(B,other),pair=B.tags.flatMap(([p,n],i)=>B.tags.slice(i+1).filter(([t,m])=>m!==n&&at[t]===at[p]).map(([t])=>[p,t]))[0];
      if(pair)return lead(c,'Keep different tags on different octopi by filling in the dotted square.',{rings:pair})
    }
  }
  const c=q.c,v=answer[c],other=V.slice();other[c]=3-v;
  const next=readBoard(B,other),bad=k=>next[k].findIndex(p=>(p.state??p)==='bad'||p.bad);
  if(next.loops.length){
    const under=tunnel(B,other,next.loops);
    return lead(c,'The other way makes a loop'+(under?' through the burrows':'')+'. Follow the dots!',
      {rings:under?B.holes.flat().filter(p=>next.loops.some(c=>B.edges[c][other[c]].includes(p))):[]})
  }
  let i=bad('hearts');
  if(i>=0)return lead(c,'The sweethearts must pass through the dotted square to meet!',{rings:B.hearts[i]});
  if(bad('clouds')>=0)return lead(c,'Keep the grumps on different octopi by filling in the dotted square.',{rings:B.clouds.filter((_,k)=>next.clouds[k]==='bad')});
  i=bad('tags');
  if(i>=0){
    const [p,n]=B.tags[i],mate=B.tags.find(([t,m])=>t!==p&&m!==n&&next.at[t]===next.at[p]);
    return mate?lead(c,'Keep different tags on different octopi by filling in the dotted square.',{rings:[p,mate[0]]}):
      lead(c,'The other way makes this octopus too '+(next.tags[i].have>n?'big':'small')+' for its tag. Follow the dots!',{rings:[p]})
  }
  i=next.flies.findIndex(f=>f.bad);
  if(i>=0)return lead(c,'The light must bounce off the dotted square to reach its flower!',{doors:B.flies[i]});
  return lead(c,'Only one way works here! Follow the dots!')
}

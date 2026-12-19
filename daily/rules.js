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

// The game's hint lines, as a player meets them before the Jar taps card: one marked square at a time.
const reasons={
  loop:'Joining these would send an octopus loopy!',
  hearts:'This is the only way the sweethearts can meet!',
  clouds:'Careful! That puts two grumps on one octopus.',
  flies:'Turn this square to bounce the light along!',
  chain:'Only one way works here!'
};
const touches=(B,c,p)=>B.edges[c][1].includes(p)||B.edges[c][2].includes(p);
export function hintFor(B,V,answer) {
  const view=readBoard(B,V),wrong=B.cells.filter(c=>V[c]&&V[c]!==answer[c]);
  if(wrong.length){
    // A square that's wrong: name the trouble it shows, if it shows any.
    const looped=wrong.find(c=>view.loops.includes(c));
    if(looped!=null)return {c:looped,v:answer[looped],text:'This octopus is going loopy!'};
    for(const j of view.jars){
      if(!j.bad)continue;
      const c=wrong.find(c=>touches(B,c,j.p));
      if(c!=null)return {c,v:answer[c],ring:j.p,text:j.left<0?'This jar doesn’t have any jam left.':'There’s still jam in this jar!'};
    }
    return {c:wrong[0],v:answer[wrong[0]],text:'This one’s turned the wrong way. Flip it!'};
  }
  const j=bestJar(view);
  if(j&&j.fill.length)return {c:j.fill[0][0],v:j.fill[0][1],ring:j.p,text:j.left?'Still jam in this jar!':'Nothing left to eat!'};
  const q=probe(B,V,view);
  if(!q)return null;
  const c=q.c,v=answer[c];
  if(q.why==='jar'&&q.pin!=null)return {c,v,ring:q.pin,text:B.edges[c][v].includes(q.pin)?'Still jam in this jar!':'Nothing left to eat!'};
  if(q.why==='tags'){
    const i=B.tags.findIndex(([p])=>p===q.pin),n=i<0?0:B.tags[i][1],have=q.other?.tags[i]?.have??0;
    return {c,v,text:have>n?'That would make this octopus '+have+(have===1?' square':' squares')+' big, but its tag says '+n+'!':'Its tag says '+n+'!'};
  }
  return {c,v,text:reasons[q.why]||reasons.chain};
}

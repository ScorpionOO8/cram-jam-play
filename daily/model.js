import {readBoard} from './rules.js?v=285';
export const epoch=Date.UTC(2026,10,29), dayMs=86400000, weeks=109;
export const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat','Challenge'];
export const fullDays=['Sunday Party','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Weekly Challenge'];
export const grades=['Tricky','Breezy','Easy','Easy','Medium','Tricky','Fiendish','Fiendish'];
export function fmtTime(seconds){
  const h=Math.floor(seconds/3600),m=Math.floor(seconds/60)%60;
  return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(seconds%60).padStart(2,'0')
}
export const iso=i=>new Date(epoch+i*dayMs).toISOString().slice(0,10);
export function today(now=new Date()){
  return Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-epoch)/dayMs);
}
export function dateLabel(index,opts={month:'short',day:'numeric'}){
  return new Date(epoch+index*dayMs).toLocaleDateString('en-US',{timeZone:'UTC',...opts});
}
export function weekLabel(w,year=false){
  const start=w*7,end=start+6;
  const crosses=iso(start).slice(0,4)!==iso(end).slice(0,4);
  const same=iso(start).slice(0,7)===iso(end).slice(0,7);
  return dateLabel(start)+(crosses?', '+iso(start).slice(0,4):'')+' – '+
    dateLabel(end,same?{day:'numeric'}:undefined)+
    (year||crosses||iso(start).slice(0,4)!==String(new Date().getFullYear())?', '+iso(end).slice(0,4):'');
}
export const clampWeek=t=>Math.max(0,Math.min(weeks-1,Math.floor(t/7)));
export function slot(w,d){
  const weekly=d===7,i=w*7+Math.min(d,6),day=iso(i),id=(weekly?'bonus':'day')+'='+day;
  const label=weekly?'Weekly Challenge':d===0?'Sunday Party':fullDays[d];
  return {w,d,i,id,day,weekly,number:weekly?w+1:i+1,label,release:weekly?w*7:i};
}
export function parseLink(search){
  const params=new URLSearchParams(search);
  const weekly=params.has('bonus'),k=weekly?'bonus':'day';
  if(!params.has(k))return null;
  const s=params.get(k);
  if(!/^\d{4}-\d\d-\d\d$/.test(s)||params.getAll(k).length!==1||weekly&&params.has('day'))return false;
  const i=(Date.parse(s+'T00:00:00Z')-epoch)/dayMs;
  if(!Number.isInteger(i)||i<0||i>=7*weeks||iso(i)!==s||weekly&&i%7!==6)return false;
  return slot(Math.floor(i/7),weekly?7:i%7);
}
export const gameLink=key=>new URL('./?'+key.id,location.href).href;
export const longDate=key=>key.weekly?weekLabel(key.w,true):dateLabel(key.i,{weekday:'long',month:'short',day:'numeric',year:'numeric'});
export const shortDate=key=>key.weekly?'Challenge · '+weekLabel(key.w):fullDays[key.d]+' · '+dateLabel(key.i);

function snapshot(values,cost=0,last=-1,used=false){
  return {values,cost,last,used};
}
function packed(state){
  return [state.values.join(''),state.cost,state.last,+state.used]
}

export class Run {
  constructor(B,archive){
    this.B=B;
    this.record=archive?.record||null;
    this.gold=!!(archive?.gold||this.record?.gold);
    this.clock=0;
    this.history=[snapshot(B.empty())];this.cursor=0;
    this.view=readBoard(B,this.state.values);
    this.done=false;this.finish=null;
    this.replay=!!this.record;
    const s=archive?.progress;
    if(Array.isArray(s?.moves)&&s.moves.length<=401&&Number.isInteger(s.at)&&s.moves[s.at]&&
      Number.isFinite(s.ms)&&s.ms>=0&&s.moves.every(m=>Array.isArray(m)&&
        typeof m[0]==='string'&&m[0].length===B.mask.length&&/^[012]+$/.test(m[0])&&
        Number.isInteger(m[1])&&m[1]>=0&&Number.isInteger(m[2])&&[0,1].includes(m[3]))){
      this.history=s.moves.map(([str,c,l,u])=>snapshot(Array.from(str,Number),c,l,!!u));
      this.cursor=s.at;this.clock=s.ms||0;
      this.view=readBoard(B,this.state.values);
    }
  }
  get state(){return this.history[this.cursor]}
  get moved(){return this.cursor!==0||this.history.length>1||this.state.used}
  get archived(){
    return {record:this.record,gold:this.gold,progress:!this.done&&this.moved?
      {moves:this.history.map(packed),ms:Math.round(this.clock),at:this.cursor}:null};
  }
  // Consecutive changes on one square count as one move. A ready jar
  // fills its entire group in one. A swipe is one undoable batch.
  play(actions,jar=false) {
    if(this.done||!actions.length)return false;
    const V=this.state.values.slice(),order=[];
    let {cost,last,used}=this.state,changed=false;
    for(const [c,v] of actions){
      if(!this.B.edges[c]||V[c]===v||![0,1,2].includes(v))continue;
      if(!jar&&c!==last)cost++;
      V[c]=v;changed=true;last=c;order.push(c);
    }
    if(!changed)return false;
    if(jar){cost++;last=-1}
    this.push({...snapshot(V,cost,last,used),order});return true;
  }
  // When each square was filled, for the drawing: later is larger. Squares still under the finger (drawn) are the newest.
  order(drawn=[]){
    const at=[];let was=this.B.empty();
    this.history.slice(0,this.cursor+1).forEach((s,n)=>{
      for(const c of this.B.cells)if(s.values[c]!==was[c])at[c]=n+(s.order?(s.order.indexOf(c)+1)/1e3:c===s.last?.9:0);
      was=s.values
    });
    drawn.forEach((c,i)=>{at[c]=1e6+i});
    return at
  }
  tap(c,back=false){return this.play([[c,(this.state.values[c]+(back?2:1))%3]])}
  fill(p){return this.play(this.view.jars.find(j=>j.p===p)?.fill||[],true)}
  hint(){
    // Undoing the suggested move cannot remove the hint. Clear starts fresh.
    this.state.used=true;
    for(let k=this.cursor-1;k>=0;k--){
      if(!this.history[k+1].cost&&this.history[k].cost)break;
      this.history[k].used=true;
    }
    this.history.length=this.cursor+1;
  }
  push(s){
    this.history.length=this.cursor+1;
    this.history.push(s);
    if(this.history.length>401)this.history.shift();
    this.cursor=this.history.length-1;
    this.refresh();
  }
  refresh(){
    this.view=readBoard(this.B,this.state.values);
    if(this.view.won&&!this.done){
      this.done=true;
      const gold=this.state.cost<=this.B.par&&!this.state.used;
      this.finish={gold,time:Math.max(1,Math.round(this.clock/1000))};
      if(!this.record)this.record=this.finish;
      this.earned=gold&&!this.gold;this.gold||=gold;
    }
  }
  moveHistory(by){
    if(this.done||!this.history[this.cursor+by])return false;
    this.cursor+=by;this.state.last=-1;this.refresh();return true;
  }
  clear(){
    if(this.done||!this.state.used&&!this.state.values.some(Boolean))return false;
    this.push(snapshot(this.B.empty()));return true;
  }
}

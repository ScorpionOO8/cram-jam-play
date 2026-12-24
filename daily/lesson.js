import {makeBoard,many,scoops} from './rules.js?v=285';

// The game's levels 1 and 2 on one board, for somebody who has never played: nine squares, Ollie above the board and one idea
// per square. Reach a jar, finish it, avoid an empty one. Until those three are right only the glowing square takes a tap, a
// swipe or a key. Then the whole board is open. No jar touches the square in the middle, so only the loop rule decides it: once
// three sides of the loop are there Ollie asks what happens, the first tap closes the loop, and he says what it is.
// The words are the game's own.
const SOL=[2,1,2,2,2,1,1,2,1],FIRST=[1,0,2],MIDDLE=4,LOOP=[3,6,7];
export const lessonBoard=()=>makeBoard({jars:'.2.....02..1.201',width:3,palette:0,par:99,artSeed:10},
  {mask:'111111111'});
const YUM=['Yum, one scoop eaten! The number shows how many are left.','Yum, last scoop! Now this jar is empty.'];

export class Lesson{
  // el holds Ollie and his words, bubble is the page's word beside a jar, say reads a line out, won is called after the last hop.
  constructor({run,controls,el,bubble,announce,won}){
    Object.assign(this,{run,controls,el,bubble,announce,won});
    el.innerHTML='<i aria-hidden="true"></i><p aria-hidden="true"><svg viewBox="0 0 11 22" width="11" height="22"><path d="M12 1.5C8 7 5 10 1 11C5 12 8 15 12 20.5"/></svg><span></span></p>';
    this.old=this.V.slice();this.recent=[];this.told=0;this.yum=0;this.timer=0;
    this.free=this.goal=this.praised=this.looped=false;this.cue=null;
    controls.bump=()=>this.bump();
    this.sizes=new ResizeObserver(()=>this.fit());this.sizes.observe(document.getElementById('playfield'));
    document.fonts?.ready.then(()=>this.fit());
    this.speak(this.old,false)
  }
  get V(){return this.run.state.values}
  // The square that has to come next, or -1 when the board is open.
  get next(){return this.free||this.run.done?-1:FIRST.find(c=>this.V[c]!==SOL[c])??-1}
  // Only the loop can decide the middle square now.
  get asks(){const V=this.V;return !this.run.done&&!V[MIDDLE]&&LOOP.every(c=>V[c]===SOL[c])&&!V.some((v,c)=>this.wrong(c))}
  wrong(c){return !!this.V[c]&&this.V[c]!==SOL[c]}
  destroy(){this.sizes.disconnect();clearTimeout(this.timer);clearTimeout(this.yum);this.el.hidden=true;this.el.replaceChildren();this.el.className='';this.controls.only=-1;this.controls.bump=null}
  wait(ms,f){clearTimeout(this.timer);this.timer=setTimeout(f,ms)}

  // c glows, v is the way it goes, jar is the one in trouble, hand taps along.
  say(text,{c=null,hand=false,happy=false,jar=null,ask=false,loop=false}={}){
    this.cue={text,c,ask,loop,at:performance.now()};
    this.el.classList.toggle('happy',happy);this.el.hidden=false;this.words(text);
    const w=this.run.B.w;
    this.announce(text+(c!=null?' Row '+(1+Math.floor(c/w))+', column '+(1+c%w)+'.':''));
    this.controls.drawing.show(c==null?null:{c,hand,jar});
    if(happy&&!this.run.done)this.wait(5500,()=>this.hide())
  }
  words(text){
    const el=this.el;el.querySelector('span').textContent=text.replace(/(\d) (?=scoop|square)/g,'$1\u00a0');
    this.fit();el.classList.remove('new');void el.offsetWidth;el.classList.add('new')
  }
  // The balloon is only as wide as its longest line.
  fit(){
    const p=this.el.querySelector('p');if(!p)return;
    p.style.width='';p.style.animation='none';
    const range=document.createRange();range.selectNodeContents(p.lastChild);
    const line=Math.max(...[...range.getClientRects()].map(r=>r.width)),box=getComputedStyle(p),h=p.offsetHeight;
    if(line>0)p.style.width=Math.ceil(line+parseFloat(box.paddingLeft)+parseFloat(box.paddingRight))+1+'px';
    if(p.offsetHeight>h)p.style.width='';
    p.style.animation=''
  }
  hide(){this.cue=null;this.el.hidden=true;this.controls.drawing.show(null)}
  bump(){this.controls.drawing.wiggle()}

  // After every move, Undo, Redo and Clear.
  turn(kind){
    const was=this.old,V=this.V,history=kind==='undo'||kind==='redo';
    const edits=this.run.B.cells.filter(c=>V[c]!==was[c]);
    this.old=V.slice();this.recent=[...edits,...this.recent.filter(c=>!edits.includes(c))];
    clearTimeout(this.timer);this.speakUp();
    // Somebody who has had time to read about the loop doesn't need the rule again at the end.
    if(this.cue?.loop&&performance.now()-this.cue.at>900)this.looped=true;
    if(this.run.done){this.hide();this.controls.only=-1;return}
    if(!V.some(Boolean)){this.free=this.goal=this.praised=false;this.told=0;this.fixing=null}
    else if(FIRST.every(c=>V[c]===SOL[c]))this.free=true;
    this.speak(was,history);
    if(!history&&!this.cue?.ask)this.scoop(was)
  }
  speak(was,history){
    const c=this.controls.only=this.next,V=this.V;
    if(c>=0){
      if(V[c]===2||V[c]&&c===1)return this.say('Tap the gold square twice to flip it!',{c});
      if(V[c])return this.say(c?'There’s nothing to eat, so tap again to flip away.':'Tap again to flip the octopus towards the jam!',{c});
      return c===1?this.say('Tap here to help an octopus eat the jar of jam!',{c,hand:true}):
        this.say(c?'What do you do with an empty jar?':'Now try to eat the last scoop!',{c})
    }
    const f=this.fixing,r=this.issue(),cue=this.cue,asked=!history&&cue?.ask&&was[MIDDLE]!==V[MIDDLE];
    // Halfway through a flip that takes two taps.
    if(f&&!history&&was[f.c]===2&&!V[f.c]&&SOL[f.c]===1)return this.say('One more tap to flip it!',{c:f.c});
    if(r){
      if(asked&&r.why==='loop')return this.fix(r,false,true);
      const chain=!history&&f&&was[f.c]!==V[f.c]&&V[f.c]===SOL[f.c];
      if(this.cue?.c!==r.c)this.hide();
      this.wait(chain?470:810,()=>this.fix(r,chain));return
    }
    this.fixing=null;
    if(!this.goal){this.goal=true;return this.say('Now fill every square and eat all the jam!')}
    if(V[MIDDLE]===SOL[MIDDLE]&&(asked||!history&&cue?.loop&&cue.c===MIDDLE&&!this.looped)){this.looped=true;return this.say('Right! The other way makes a loop.',{happy:true})}
    if(this.asks){if(!cue?.ask)this.say('What happens if you fill in this square?',{c:MIDDLE,ask:true});return}
    if(f&&!history&&!this.praised&&V[f.c]===SOL[f.c]){this.praised=true;return this.say('Nice flip!',{happy:true})}
    this.hide()
  }
  // The wrong square behind a red jar or a loop, the latest one first.
  issue(){
    const {jars,loops}=this.run.view,{B}=this.run,all=[];
    for(const c of loops)if(this.wrong(c))all.push({c,why:'loop'});
    if(!all.length)for(const j of jars){
      if(j.left>=0&&!j.bad)continue;
      const over=j.left<0;
      for(const [c,v] of B.jars.find(q=>q.p===j.p).around)if(this.wrong(c)&&(this.V[c]===v)===over)all.push({c,j,why:over?'over':'lack'})
    }
    const rank=c=>{const i=this.recent.indexOf(c);return i<0?99:i};
    // One tap can trouble two jars. An empty one with an X is the easier to see.
    return all.sort((a,b)=>rank(a.c)-rank(b.c)||(b.why==='over')-(a.why==='over'))[0]
  }
  fix(r,chain,asked=false){
    const twice=this.V[r.c]===2,j=r.j;this.fixing=r;
    let tap=twice?'Tap the gold square twice.':'Tap the gold square.';
    // The first loop is always named.
    if(chain&&(r.why!=='loop'||this.looped))tap=twice?'Now tap this one twice!':'Now flip this one!';
    else if(r.why==='loop')tap='This is a loop! Don’t make loops'+(asked&&!twice?', so tap again to flip it.':'. '+tap);
    else if(r.why==='lack')tap=(j.free.length?scoops(j.left)+' for only '+many(j.free.length,'square'):scoops(j.left)+' left in this jar')+'! '+tap;
    else if(!j.count)tap='There’s no jam here! '+tap;
    else tap='Only '+scoops(j.count)+' for '+many(j.count-j.left,'square')+'! '+tap;
    this.say(tap,{c:r.c,jar:j?.p,loop:r.why==='loop'})
  }

  // A bubble may reach up to the page's top bar, or to the edge of the page when the bar stands beside the board.
  get roof(){
    const bar=document.querySelector('.game-head').getBoundingClientRect(),top=this.el.nextElementSibling.getBoundingClientRect().top;
    return bar.bottom<=top?bar.bottom+2:8
  }
  // What a jar's number means, once for a scoop and once for a finished jar. Ollie waits until the bubble has gone.
  // Without room for it above the jar he says it himself, so it never covers the next square.
  scoop(was){
    const {B,view}=this.run,V=this.V;
    if(view.complete||view.loops.length||view.jars.some(j=>j.left<0||j.bad))return;
    const ate=view.jars.filter(j=>{
      const by=B.jars.find(q=>q.p===j.p).around;
      return by.some(([c,v])=>V[c]===v&&was[c]!==v)&&!by.some(([c])=>this.wrong(c))
    });
    const j=!(this.told&1)&&ate.find(j=>j.left)||!(this.told&2)&&ate.find(j=>!j.left);
    if(!j)return;
    const last=j.left?0:1;
    this.el.classList.add('hush');
    // Let the number drop first. Another tap takes over instead.
    this.yum=setTimeout(()=>{
      this.yum=0;
      if(document.hidden||document.querySelector('dialog[open]'))return this.speakUp();
      this.told|=1<<last;
      const at=this.controls.spot({pin:j.p}),ms=last?3400:4600;
      if(at.y-at.r-10-(last?60:84)>=this.roof)return this.bubble(YUM[last],{pin:j.p},ms);
      this.el.hidden=false;this.words(YUM[last]);this.el.classList.replace('hush','aside');this.announce(YUM[last]);
      this.yum=setTimeout(()=>this.speakUp(),ms)
    },320)
  }
  // The bubble has gone, or another tap came.
  speakUp(){
    clearTimeout(this.yum);this.yum=0;
    const el=this.el,aside=el.classList.contains('aside');
    if(!aside&&!el.classList.contains('hush'))return;
    el.classList.remove('hush','aside');
    if(!this.cue)el.hidden=true;else this.words(this.cue.text)
  }
  // The Hint button speaks for itself. While a square is guided, Ollie is the hint. It never answers his question about the loop.
  hint(){
    if(this.next>=0||this.asks&&this.cue?.ask){this.bump();return true}
    clearTimeout(this.timer);this.speakUp();this.hide();return false
  }
  finish(){
    this.say(this.looped?'You did it!':'You did it! Just one more rule: don’t make a loop.',{happy:true});
    this.won()
  }
}

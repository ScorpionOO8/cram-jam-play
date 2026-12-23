import {pieceCanvas} from './illustration.js?v=283';

// The game's own cards. A first visit opens on the rules card. The first time a day brings a piece,
// a card in the middle of the screen names it, as on the game's path. How to play holds the same words.
// The rules are written like the pieces: a name, and a line under it where there is more to say.
const RULES=[['Eat all the jam and avoid empty jars','Each number is how many scoops are left.'],
  ['Fill every square','Tap again to flip, once more to clear. Or swipe diagonally.'],['Don’t make a loop']];
const PIECES=[
 ['flies','fly0','Fireflies','Light bounces off octopi! Lead it home to its flower.'],
 ['hearts','heart0','Sweethearts','These two belong together. Put both hearts on one octopus!'],
 ['holes','hole0','Burrows','Octopi go in one burrow and out the matching one! Watch for loops.'],
 ['clouds','cloud','Grumps','Grumps don’t get along, so keep them on different octopi!'],
 ['tags','tag3help','Name tags','The number on a name tag is how many squares its octopus fills. No more, no less!']
];
const BASICS=[
 ['jar22','Jar taps','Just as many scoops left as open squares? Tap the jar to fill them all! Empty jars work too.'],
 ['crown','Crowns','To win a crown, tap jars that fill 2 or more squares first, and skip the Hint button. After a hint, tap Clear to try for the crown again.']
];
const KEYS=[['← ↑ ↓ →','Move. W, A, S and D work too'],['Space','Tap the square or jar'],['/ \\','Fill the square, one way or the other'],
 ['J','Jars and back'],['Z','Undo'],['Y','Redo'],['C','Clear'],['H','Hint']];
export const dayPieces=B=>PIECES.filter(([k])=>B[k].length).map(([k])=>k);

function rulesList(){
  const ol=document.createElement('ol');ol.className='rules-list';
  for(const [name,line] of RULES){
    const li=document.createElement('li'),p=document.createElement('p'),b=document.createElement('strong');
    b.textContent=name;p.append(b,line||'');li.append(p);ol.append(li)
  }
  return ol
}
function row(img,name,line){
  const d=document.createElement('div');d.className='rule';
  d.append(pieceCanvas(img,44));
  const p=document.createElement('p');
  const b=document.createElement('strong');b.textContent=name;
  p.append(b,line);
  d.append(p);return d
}
// How to play: the game's Help page for one Daily. The rules, today's pieces, then Jar taps and Crowns under Optional
// (neither is needed to solve a board; "Bonus" would be confused with the map's Bonus levels).
export function tutorial(node,B){
  node.append(rulesList());
  const today=PIECES.filter(([k])=>B[k].length);
  // One thin line between the rules and the rest.
  node.append(document.createElement('hr'));
  for(const [,img,name,line] of today)node.append(row(img,name,line));
  for(const [img,name,line] of BASICS)node.append(row(img,name,line));
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  // On a computer it lists the keys, as the game's Help does.
  const h=document.createElement('h3'),dl=document.createElement('dl');h.textContent='Keys';dl.className='keyrows';
  for(const [keys,what] of KEYS){
    const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    for(const k of keys.split(' ')){const kbd=document.createElement('kbd');kbd.textContent=k;dt.append(kbd)}
    dd.textContent=what;div.append(dt,dd);dl.append(div)
  }
  node.append(h,dl)
}

// One card at a time. The rules card waits for its button; on a first visit it also names the pieces on the day's board
// (this.pieces), all on the one card. Later, one card holds every piece that is new that day (a list of them).
// It leaves at Got it, Escape, or a tap on the dimmed board, which plays no square.
export class Cards{
  constructor(onChange){
    this.queue=[];this.current=null;this.onChange=onChange;
    this.el=document.createElement('div');this.el.id='jcard';this.el.hidden=true;document.body.append(this.el);
    this.el.addEventListener('click',e=>{if(e.target.closest('.jc-go button'))this.done()});
    document.addEventListener('pointerdown',e=>{if(this.current&&this.current!=='rules'&&(!e.target.closest('#jcard')||e.target.classList.contains('jc-dim'))){e.preventDefault();this.done()}},true);
    document.addEventListener('keydown',e=>{
      if(!this.current)return;
      // The page behind the card stays out of reach while it is open.
      if(e.key==='Tab'){e.preventDefault();e.stopPropagation();this.el.querySelector('.jc-go button').focus();return}
      if(!['Escape','Enter'].includes(e.key))return;
      if(e.key==='Enter'&&e.target.closest?.('button'))return;
      e.preventDefault();e.stopPropagation();this.done()
    },true)
  }
  get open(){return !!this.current}
  get blocking(){return !!this.current}
  show(list){
    if(list.includes('rules'))this.queue.push('rules');
    const fresh=list.filter(k=>k!=='rules');if(fresh.length)this.queue.push(fresh);
    if(!this.current)this.next()
  }
  clear(){this.queue=[];this.current=null;this.el.hidden=true;this.el.replaceChildren()}
  next(){
    this.current=this.queue.shift()||null;
    if(!this.current){this.el.hidden=true;this.el.replaceChildren();this.onChange?.();return}
    this.render(this.current);this.onChange?.()
  }
  done(){
    if(!this.current)return;
    this.current=null;this.el.hidden=true;this.el.replaceChildren();
    if(this.queue.length)setTimeout(()=>{if(!this.current)this.next()},180);
    this.onChange?.()
  }
  render(k){
    const el=this.el,card=document.createElement('div');card.className='jc';
    const go=document.createElement('div');go.className='jc-go';
    const btn=document.createElement('button');btn.className='gold';btn.type='button';go.append(btn);
    if(k==='rules'){
      el.className='rules';
      card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-labelledby','jc-t');
      const dim=document.createElement('div');dim.className='jc-dim';
      const h=document.createElement('h2');h.id='jc-t';h.textContent='How to play';h.tabIndex=-1;
      btn.textContent='Let’s play';
      card.append(h,rulesList());
      const today=PIECES.filter(([q])=>(this.pieces||[]).includes(q));this.pieces=null;
      if(today.length){
        card.append(document.createElement('hr'));
        for(const [,img,name,line] of today)card.append(row(img,name,line))
      }
      card.append(go);el.replaceChildren(dim,card);el.hidden=false;
      h.focus({preventScroll:true})
    }else{
      el.className='mech';card.tabIndex=-1;
      const today=PIECES.filter(([q])=>k.includes(q));
      card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label',today.map(([,,name])=>name).join(', '));
      card.classList.toggle('many',today.length>3);
      const dim=document.createElement('div');dim.className='jc-dim';
      for(const [,img,name,line] of today){
        const r=document.createElement('div');r.className='jc-row';
        const tx=document.createElement('div');tx.className='jc-tx';
        const b=document.createElement('b');b.textContent=name;const w=document.createElement('span');w.textContent=line;
        tx.append(b,w);r.append(pieceCanvas(img,62),tx);card.append(r)
      }
      btn.textContent='Got it';card.append(go);el.replaceChildren(dim,card);el.hidden=false;
      card.focus({preventScroll:true})
    }
  }
}

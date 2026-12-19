import {pieceCanvas} from './illustration.js?v=218';

// The game's own cards. A first visit opens on the rules card. The first time a day brings a piece,
// one line names it over the real board, as a Daily does in the game. How to play holds the same words.
const RULES=['Fill every square.','Octopi eat jam and avoid empty jars.','Don’t let an octopus go loopy.'];
const PIECES=[
 ['flies','fly0','Fireflies','Guide the firefly’s light to its flower.'],
 ['hearts','heart0','Sweethearts','Sweethearts share one octopus.'],
 ['holes','hole0','Burrows','Matching burrows connect underground.'],
 ['clouds','cloud','Grumps','Two grumps never share an octopus.'],
 ['tags','tag3','Name tags','A name tag says how many squares its octopus covers.']
];
const BASICS=[
 ['jar22','Jar taps','Tap a jar if it’s ready.'],
 ['crown','Crowns','Earn a crown by tapping sparingly and using no hints.']
];
export const dayPieces=B=>PIECES.filter(([k])=>B[k].length).map(([k])=>k);

function rulesList(){
  const ol=document.createElement('ol');ol.className='rules-list';
  for(const t of RULES){const li=document.createElement('li');li.textContent=t;ol.append(li)}
  return ol
}
function row(img,name,line){
  const d=document.createElement('div');d.className='rule';
  d.append(pieceCanvas(img,44));
  const p=document.createElement('p');
  const b=document.createElement('strong');b.textContent=name;
  p.append(b,document.createElement('br'),line);
  d.append(p);return d
}
// How to play: the game's Help page for one Daily. The rules, the two techniques, then today's pieces.
export function tutorial(node,B){
  node.append(rulesList());
  for(const [img,name,line] of BASICS)node.append(row(img,name,line));
  const today=PIECES.filter(([k])=>B[k].length);
  if(today.length){
    const h=document.createElement('h3');h.textContent='On today’s board';node.append(h);
    for(const [,img,name,line] of today)node.append(row(img,name,line))
  }
  const p=document.createElement('p');p.className='detail';
  p.textContent='Your share card keeps your first try. A new puzzle arrives at local midnight.';
  node.append(p)
}

// One card at a time. The rules card waits for its button. A piece card leaves at Got it,
// Escape, or a tap anywhere else, and that tap still goes through to the board.
export class Cards{
  constructor(onChange){
    this.queue=[];this.current=null;this.onChange=onChange;
    this.el=document.createElement('div');this.el.id='jcard';this.el.hidden=true;document.body.append(this.el);
    this.el.addEventListener('click',e=>{if(e.target.closest('.jc-go button'))this.done()});
    document.addEventListener('pointerdown',e=>{if(this.current&&this.current!=='rules'&&!e.target.closest('#jcard'))this.done()},true);
    document.addEventListener('keydown',e=>{
      if(!this.current||!['Escape','Enter'].includes(e.key))return;
      if(e.key==='Enter'&&e.target.closest?.('button'))return;
      e.preventDefault();e.stopPropagation();this.done()
    },true);
    addEventListener('resize',()=>this.place())
  }
  get open(){return !!this.current}
  get blocking(){return this.current==='rules'}
  show(list){
    this.queue.push(...list);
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
      const pics=document.createElement('div');pics.className='jc-pics';pics.setAttribute('aria-hidden','true');
      const D=document.documentElement.dataset.theme==='dark'?'dark':'light';
      for(const [i,name] of ['start','board'].entries()){
        if(i){const a=document.createElement('span');a.className='jc-arrow';a.textContent='→';pics.append(a)}
        const img=document.createElement('img');img.alt='';img.src='img/card-'+name+'-'+D+'.webp?v=218';pics.append(img)
      }
      btn.textContent='Let’s play';
      card.append(h,pics,rulesList(),go);el.replaceChildren(dim,card);el.hidden=false;
      h.focus({preventScroll:true})
    }else{
      el.className='mech';
      const [,img,name,line]=PIECES.find(([q])=>q===k);
      card.setAttribute('role','status');
      const tx=document.createElement('div');tx.className='jc-tx';
      const b=document.createElement('b');b.textContent=name;const s=document.createElement('span');s.textContent=line;
      tx.append(b,s);btn.textContent='Got it';
      card.append(pieceCanvas(img,52),tx,go);el.replaceChildren(card);el.hidden=false;
      this.place()
    }
  }
  // A piece card sits between the top buttons and the board, or over the board tools when a tall board leaves no room.
  place(){
    if(this.current==null||this.current==='rules')return;
    const card=this.el.querySelector('.jc');if(!card)return;
    const head=document.querySelector('.game-head')?.getBoundingClientRect(),board=document.getElementById('surface')?.getBoundingClientRect(),tools=document.getElementById('actions')?.getBoundingClientRect();
    const h=card.offsetHeight,low=board?board.top:innerHeight,foot=board?board.bottom:innerHeight;
    // (in short landscape the buttons stand beside the board, not above and below it)
    const top=head&&head.bottom<=low+1?head.bottom:8,end=tools&&tools.height&&tools.top>=foot-4?tools.bottom:0;
    const y=low-top>=h+12?top+(low-top-h)/2:end-foot>=h+8?Math.max(foot+8,end-h):top+6;
    card.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px'
  }
}

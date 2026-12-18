import {Drawing,pieceCanvas} from './illustration.js?v=212';
import {makeBoard} from './rules.js';
import {Run} from './model.js?v=212';

const rules=[
 ['heart0','Sweethearts','These two are sweethearts! Put both hearts on the same octopus.','hearts'],
 ['cloud','Grumps','No octopus wants two grumps. Keep them on separate octopi.','clouds'],
 ['hole0','Burrows','Matching burrows are one tunnel. A second way between them would send an octopus loopy.','holes'],
 ['tag5','Name tags','This octopus wants exactly as many arms as its tag says. Count branches too!','tags'],
 ['fly0','Fireflies','Help the firefly’s light bounce off the octopi to reach its flower.','flies'],
 ['crown','Crowns','Want a crown? Tap a ready jar, not its squares, and skip the hints.']
];
function addRules(node,B,includeCrown){
  for(const [img,name,txt,mechanic] of rules){
    if(mechanic ? !B[mechanic].length : !includeCrown)continue;
    const d=document.createElement('div');d.className='rule';
    d.append(pieceCanvas(img,40));
    const p=document.createElement('p');p.innerHTML='<strong>'+name+'</strong><br>'+txt;
    d.append(p);node.append(d)
  }
}
function todaysRules(node,B,end){
  addRules(node,B,true);
  const p=document.createElement('p');p.className='detail';
  p.textContent='Your share card keeps your first result and time. A new puzzle arrives at local midnight.';node.append(p);
  const go=document.createElement('button');
  go.className='gold';go.textContent='Back to Daily';go.onclick=end;node.append(go)
}
const finish='Not a drop left!';
const recapText='Fill every square, eat all the jam, and don’t go loopy.';
export function introduction(node,daily,end){
  lesson(node,sample=>{
    const title=node.closest('dialog').querySelector('h2');
    title.textContent=finish;
    const recap=document.createElement('p');
    recap.textContent=recapText;
    const extras=document.createElement('div');
    extras.className='lesson';
    addRules(extras,daily,false);
    sample.classList.add('solved-sample');
    node.replaceChildren(sample,recap);
    if(extras.childElementCount){
      const heading=document.createElement('h3');
      heading.textContent='On today’s board';
      node.append(heading,extras)
    }
    const play=document.createElement('button');
    play.className='gold';play.textContent='Play today’s puzzle';play.onclick=end;
    node.append(play);node.scrollTop=0;
    title.focus({preventScroll:true})
  });
  const skip=document.createElement('button');
  skip.className='turquoise';skip.id='skip';skip.textContent='I already know how to play';
  skip.onclick=end;node.append(skip)
}
export function tutorial(node,daily,end){
  node.innerHTML=`
    <div class="pick" role="group" aria-label="How to play">
      <button aria-controls="practice" aria-pressed="true">Basics</button>
      <button aria-controls="todayRules" aria-pressed="false">Today’s rules</button>
    </div>
    <div class="lesson" id="practice"></div>
    <div class="lesson" id="todayRules" hidden></div>`;
  const [basics,today]=node.querySelectorAll('.pick button');
  const practice=node.querySelector('#practice'),details=node.querySelector('#todayRules');
  todaysRules(details,daily,end);
  const switchTo=showRules=>{
    if(details.hidden!==showRules)return;
    practice.hidden=showRules;details.hidden=!showRules;
    basics.setAttribute('aria-pressed',!showRules);
    today.setAttribute('aria-pressed',showRules);
    showPractice(!showRules);
    node.scrollTop=0
  };
  const showPractice=lesson(practice,()=>{
    const go=document.createElement('button');go.textContent='See today’s rules';go.className='gold';
    go.onclick=()=>{switchTo(true);today.focus({preventScroll:true})};
    practice.append(go);go.focus({preventScroll:true})
  });
  const tips=document.createElement('details');
  tips.innerHTML='<summary>Tap and swipe tips</summary><p>Tap a square to fill it, flip it, then clear it. Or swipe diagonally.</p><p>Jar ready? Tap it to feed it to an octopus.</p><p>Nothing left to eat? Tap the jar to complete the adjacent squares.</p>';
  tips.ontoggle=()=>{if(tips.open)tips.scrollIntoView({block:'nearest'})};
  practice.append(tips);
  basics.onclick=()=>switchTo(false);
  today.onclick=()=>switchTo(true)
}
function lesson(node,complete){
  node.innerHTML='<p class="instruction" aria-live="polite"></p><div class="sample"><canvas width="592" height="592" aria-hidden="true"></canvas></div><p class="detail" id="lessonNote"></p>';
  const sample=node.querySelector('.sample'),instruction=node.querySelector('.instruction');
  const frame={mask:'1111',rim:'M-37 -9Q-37 -37 -9 -37H209Q237 -37 237 -9V209Q237 237 209 237H-9Q-37 237 -37 209Z'};
  const B=makeBoard({width:2,calm:true,jars:'...2....0',palette:0,artSeed:20261207},frame);
  const run=new Run(B),board=new Drawing(B,sample.querySelector('canvas'),'');
  board.practice=true;
  board.resize(false);
  const close=()=>board.destroy();
  node.closest('dialog')?.addEventListener('close',close,{once:true});
  const text=node.querySelector('#lessonNote');
  const ask=(cx,cy,jar,label,fn)=>{
    const btn=document.createElement('button');btn.className='sought'+(jar?' jar':'');
    btn.setAttribute('aria-label',label);
    const size=jar?70:76;
    Object.assign(btn.style,{width:size/2.86+'%',height:size/2.86+'%',top:(cy-5-size/2)/2.86+'%',left:(cx-5-size/2)/2.86+'%'});
    btn.onclick=fn;sample.append(btn)
  };
  function draw(){
    const V=run.state.values;
    const stage=!V[0]?0:V[0]!==2?1:V[2]!==1?2:!V[3]?3:V[3]!==2?4:!V[1]?5:V[1]===1?6:7;
    sample.querySelector('button')?.remove();
    board.set(run);
    const lines=[
      ['Who can help us eat all this jam? Let’s try tapping the glowing square.',''],
      ['Oops, he missed the jam! Tap again to turn him toward the jar.',''],
      ['Yum! 1 gulp of jam left in that jar. Tap the glowing square.',''],
      ['That jar’s done! Now tap the glowing square.',''],
      ['Oops, nothing to eat in that jar! Tap again to turn him away.',''],
      ['Now tap the last square.',''],
      ['Oh no, that octopus is going loopy! Tap again to break him out.',''],
      [finish,recapText]
    ];
    instruction.textContent=lines[stage][0];
    text.textContent=lines[stage][1];
    const spot=[[98,98,0,'Fill the top left square'],[98,98,0,'Flip the top left square'],[98,198,2,'Fill the bottom left square'],[198,198,3,'Fill the bottom right square'],[198,198,3,'Flip the bottom right square'],[198,98,1,'Fill the last square'],[198,98,1,'Flip the last square']][stage];
    if(!spot)return complete(sample);
    ask(spot[0],spot[1],false,spot[3],()=>{run.tap(spot[2]);draw()});
    if(V[spot[2]])sample.lastElementChild.classList.add('filled');
    if(stage)node.querySelector('button')?.focus({preventScroll:true})
  }
  draw();
  return visible=>visible?board.set(run,false):close()
}

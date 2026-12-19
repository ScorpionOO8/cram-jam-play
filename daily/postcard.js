// Both the in-game result and the PNG use the same square composition.
// Supply the character and wordmark separately so an outfit stays local.
export function resultPostcard(r,logo,hero,family,drawCrown){
  const c=document.createElement('canvas');c.width=c.height=1080;
  const x=c.getContext('2d'),{night,weekly,party,gold,number}=r;
  x.scale(3,3);x.textBaseline='middle';x.textAlign='center';x.lineJoin=x.lineCap='round';
  const tau=Math.PI*2,ink='#2b1b3e',paper=night?'#273957':'#fff4dd';
  const bright=night?'#f7faff':'#2d2040',soft=night?'#c6d9f2':'#704661';
  function pen(p,fill,line,width=2){
    if(typeof p==='string')p=new Path2D(p);
    if(fill){x.fillStyle=fill;x.fill(p)}
    if(line){x.strokeStyle=line;x.lineWidth=width;x.stroke(p)}
  }
  function disk(u,v,a,b,col,edge,w=2){
    const p=new Path2D();p.ellipse(u,v,a,b,0,0,tau);pen(p,col,edge,w)
  }
  function at(a,b,rot,size,draw){
    x.save();x.translate(a,b);x.rotate(rot);x.scale(size,size);draw();x.restore()
  }
  function word(t,u,v,size,width,color=bright){
    x.fillStyle=color;
    x.font='800 '+size+'px '+family;
    const span=x.measureText(t).width;
    if(span>width)x.font='800 '+size*width/span+'px '+family;
    x.fillText(t,u,v,width)
  }
  function glint(a,b,s,fill='#fff9d2',edge=null){
    at(a,b,0,s,()=>pen('M0 -9 Q1.4 -1.3 7 0 Q1.4 1.3 0 9 Q-1.4 1.3 -7 0 Q-1.4 -1.3 0 -9Z',fill,edge,1.65))
  }
  const sky=night?weekly?['#211e50','#4a468f','#8e78b5']:party?['#463373','#864c93','#ce82ac']:['#243461','#415e97','#819ccb']:
            weekly?['#8175da','#cd9fe1','#ffd49c']:party?['#fe9aac','#ffb8a2','#ffe69f']:['#6fd9ed','#aff1ee','#ffedb5'];
  const sea=night?['#375a91','#2e4679','#29375e','#628abc']:['#5ccdd5','#42afcd','#3c88b9','#aff5e5'];
  const g=x.createLinearGradient(0,0,0,168);
  g.addColorStop(0,sky[0]);g.addColorStop(.62,sky[1]);g.addColorStop(1,sky[2]);
  x.fillStyle=g;x.fillRect(0,0,360,360);
  // Soft beams behind Ollie. The sky and water change for the two special days.
  x.save();x.translate(248,138);
  for(let i=0;i<15;i++){
    x.rotate(tau/15);pen('M0 0 L320 -29 L320 29Z',night?'#faf2ff0b':'#fff9b12e')
  }
  x.restore();
  if(!weekly){
    disk(297,59,37,37,night?'#fff2c311':'#fff9dd44');
    disk(297,59,31.5,31.5,night?'#fff2c323':'#fff8da7a');
    if(night)pen('M303 34 A26 26 0 1 0 321 71 A25 25 0 0 1 303 34Z','#ffecb4');
    else disk(297,59,26,26,'#fff6c9')
  }
  function cloud(u,v,s){
    at(u,v,0,s,()=>pen('M-44 0 Q-40 -12 -25 -9 Q-10 -32 8 -14 Q24 -20 30 -7 Q42 -7 47 0Z',night?'#d7ceff36':'#fffdf2ae'))
  }
  cloud(35,132,1.4);cloud(165,105,.68);cloud(353,88,1.56);
  for(const [u,v,s] of [[16,24,.57],[146,17,.51],[340,32,.71],[257,15,.44],[156,88,.48],[26,96,.46],[325,101,.45],[68,143,.52],[193,19,.74]]){
    glint(u,v,s,night?'#ffeecb':'#ffffff')
  }
  pen('M0 148 Q23 145 43 150 T92 149 T149 146 T210 150 T272 150 T322 146 T367 148 V361 H0Z',sea[0]);
  pen('M0 155 Q30 150 60 157 T118 158 T190 154 T262 161 T328 152 L360 151 V360 H0Z',sea[1]);
  pen('M0 174 Q41 163 89 174 T189 170 T266 177 T365 165 V360 H0Z',sea[2]);
  for(const [u,v,a] of [[16,159,26],[42,177,27],[114,165,32],[77,168,13],[8,193,12],[95,191,19],[206,179,18],[336,157,24],[344,182,17],[144,181,10]]){
    disk(u,v,a,1.35,sea[3])
  }
  // A small sailboat, with a reflection below the waterline.
  function boat(u,v,s){
    at(u,v,-.07,s,()=>{
      disk(0,10,30,1.75,sea[3]);disk(-7,15,13,1,sea[3]);
      pen('M0 -34 V-1',null,ink,2.7);
      pen('M-3 -30 Q-18 -18 -20 -5 L-3 -5Z',night?'#f4d9b6':'#fff9e6',ink,1.8);
      pen('M2 -26 L18 -6 L2 -5Z','#ff839b',ink,1.8);
      pen('M-22 0 L22 -2 L12 7 L-13 7Z','#ffa954',ink,2.25);
      pen('M0 -36 L12 -33 L0 -28Z','#ff6887',ink,1.7)
    })
  }
  if(!weekly)boat(53,165,.54);
  if(weekly){
    // A pair of curling tentacles frame the Challenge like a sea monster rising.
    function tentacle(u,v,scale,rot){
      at(u,v,rot,scale,()=>{
        const a='M-14 1C-29 -38 -8 -69 19 -63 C38 -58 34 -35 21 -36 C16 -36 16 -42 18 -46 C21 -52 10 -54 5 -41 C0 -27 19 -16 19 4Z';
        pen(a,'#7652b9',ink,3.2);
        pen('M-12 0C-24 -38 -6 -65 18 -60 C34 -56 31 -40 22 -39 C27 -63 -5 -55 -2 -30 Q-1 -14 10 1Z','#bd93ff');
        pen('M-13 -26 Q-13 -43 -1 -52',null,'#e4c3ff',3.4);
        for(const [a,b,r] of [[6,-13,3],[1,-21,2.5],[-1,-30,2],[-2,-39,1.8],[1,-46,1.45]])disk(a,b,r,r,'#ffb8d0')
      })
    }
    tentacle(12,204,.94,-.22);tentacle(352,208,-.84,2.98);
    tentacle(104,226,.57,.08)
  }
  pen('M0 187 Q28 180 52 193 Q69 182 90 189 Q114 166 136 187 Q173 194 178 184 Q198 169 217 181 Q248 171 269 186 Q294 174 316 185 Q344 173 360 187 V360 H0Z',night?'#486da3':'#77e5db');
  pen('M0 204 Q35 184 68 202 Q104 183 144 198 Q190 179 227 196 Q273 181 313 198 Q348 186 360 192V360H0Z',night?'#77a2c9':'#b8fcf1');
  // A bright splash behind the feet.
  at(246,205,0,1,()=>{
    pen('M-90 0 Q-116 -12 -111 -35 Q-106 -45 -97 -35 Q-94 -53 -72 -14 Q-73 -27 -59 -30 Q-39 -24 -16 -8 L51 -16 Q59 -48 76 -25 Q94 -61 103 -42 Q111 -30 95 -6Z',night?'#9de9ff':'#eeffff',night?'#417baf':'#53b7d1',1.7);
    for(const [u,v] of [[-119,-48],[-98,-58],[-68,-41],[102,-57],[89,-54],[79,-45]])disk(u,v,3.1,4,'#eaffff',sea[1],1.1)
  });
  if(party){
    const confetti=['#f86294','#ffcc36','#67f2c0','#bb97ff','#6ec9ff'];
    for(let i=0;i<40;i++){
      const u=6+(i*73+83)%349,v=8+(i*i*39+i*19)%176;
      if(u>11&&u<149&&v>15&&v<139||u>22&&u<78&&v>137)continue;
      at(u,v,i*2.3,.85+i%4*.12,()=>{
        pen('M-3 -5Q-1 0 -3 4L2 5Q5 0 2 -4Z',confetti[i%5],ink,1.12)
      })
    }
    for(const [a,b,sign] of [[145,12,-1],[339,69,1],[96,164,1]]){
      at(a,b,0,sign,()=>{
        const path='M-8 -7 C11 -12 16 6 3 6 C-13 6 5 -12 14 17';
        pen(path,null,ink,5.5);pen(path,null,'#ffcf54',3)
      })
    }
  }
  if(logo)x.drawImage(logo,15,20,weekly?117:128,weekly?81.9:89.6);
  else word('Cram Jam',76,60,24,112);
  const subtitle=(weekly?'Weekly Challenge #':'Daily #')+number;
  const w=weekly?148:111;
  at(weekly?83:78,weekly?113:117,-.048,1,()=>{
    const tab=new Path2D();tab.roundRect(-w/2,-15,w,31,15.5);
    x.save();x.translate(0,3.4);pen(tab,'#de7b3f',ink,1.35);x.restore();
    pen(tab,'#ffd367',ink,1.35);word(subtitle,0,-.35,weekly?14.1:16.3,w-16,ink)
  });
  const {hold,high,headphones}=hero(x);
  if(hold){
    const highMark=(high?4:0)+(weekly?0:5);
    at(189,(gold?76:80)+highMark,-.145,weekly?1:.86,()=>{
      if(gold){
        const cap='M-30 27 L-41 -18 Q-41 -23 -36 -20 L-17 -7 L-3 -30 Q0 -35 3 -30 L17 -7 L36 -20 Q41 -23 41 -18 L30 27 Q0 34 -30 27Z';
        pen(cap,'#ff9c33',ink,4.1);
        pen('M-33 8 L-38 -17 L-16 -3 L0 -28 L16 -3 L38 -17 L33 9 Q0 14 -33 8Z','#ffda4e');
        pen('M-27 1 L-31 -8 M-11 -5 L-2 -19',null,'#fff4b6',3.7);
        pen('M-33 13 Q0 18 33 13 L31 26 Q0 34 -31 26Z','#ffbd37',ink,3.25);
        for(const [a,b,s] of [[-40,-20,5.6],[0,-32,6.6],[40,-20,5.6]]){
          disk(a,b,s,s,'#fff4d5',ink,3.4);disk(a-1,b-1,2,2,'white')
        }
        for(const a of [-21,21]){
          disk(a,20,4.5,4.5,'#5bdff6',ink,2.6);disk(a-1,18.9,1.5,1.5,'white')
        }
        pen('M0 6 L12 21 L0 35 L-12 21Z','#f95385',ink,3.4);
        pen('M0 11 L6 20 L-7 20Z','#ffa5b6');disk(-2,17,1.65,2.2,'white')
      }else{
        pen('M-6 -31 Q0 -39 6 -31 L15 -18 L31 -14 Q40 -12 35 -3 L25 10 L25 25 Q24 35 15 32 L0 26 L-15 32 Q-24 35 -25 25 L-25 10 L-35 -3 Q-40 -12 -31 -14 L-15 -18Z','#ff83b4',ink,4);
        pen('M0 -26 L11 -11 L28 -6 L17 8 L17 25 L0 18 L-17 25 L-17 8 L-28 -6 L-11 -11Z','#fff3db',ink,2.2);
        pen('M1 -14 C5 -5 13 -1 11 7 C10 12 5 16 0 16 C-13 16 -13 1 -7 -6 Q-5 -1 -2 -1 Q1 -5 1 -14Z','#ff8847',ink,2.2);
        pen('M-2 1 C0 5 5 5 4 10 Q3 14 0 14 Q-8 13 -2 1Z','#ffdf69')
      }
      glint(-24,-37,.76,'#fff5c3',ink)
    })
  }
  if(weekly){
    // One glossy bead rolling down the temple. Keep it clear of the hat and eyes.
    at(headphones?318:305,headphones?62:96+(high?4:0),headphones?-.35:-.12,1,()=>{
      pen('M0 -13 C-2 -6 -9 1 -9 6 A9 9 0 0 0 9 6 C9 0 3 -6 0 -13Z','#57cefb',ink,2.4);
      pen('M-7 7 Q-2 12 6 5 Q6 14 -3 12 Q-7 11 -7 7Z','#2399e3');
      pen('M-4.5 5 Q-4.5 2 -1.5 -2',null,'#f4ffff',2.9)
    })
  }
  if(gold||weekly){
    for(const [u,v,k] of [[126,169,.73],[327,57,.86],[235,13,.74]]){
      if(weekly&&headphones&&u===327)continue;
      glint(u,v,k,'#ffeb8c',ink);glint(u,v,k*.55,'#ffffe8')
    }
  }
  // One clean lower panel. The name is the title. Only status and elapsed
  // time are compared. The separate replay label never goes on the shared PNG.
  const sheet='M-6 215 Q28 194 76 204 C145 217 197 205 251 211 Q326 217 366 197 L366 366 H-6Z';
  x.save();x.translate(0,-6);pen(sheet,night?'#7ecdde':'#69d8ca',ink,1.4);x.restore();
  pen(sheet,paper,ink,1.35);
  word(r.date,180,232,14.7,308,soft);
  word(r.name,180,264,29.6,319,bright);
  const sep=night?'#52688b':'#e7caab';
  pen('M29 286 H331',null,sep,1.55);
  const u=r.time?111:180;
  if(r.time)pen('M218 299 V337',null,sep,1.55);
  const symbol='M-10 0 L-3 7 L11 -8';
  at(u-(gold?74:43),319,0,.91,()=>{
    if(gold){
      drawCrown(x,0,-1,1.5,true)
    }else{
      pen(symbol,null,ink,7.4);pen(symbol,null,'#58dca2',4.6)
    }
  });
  word(r.score,u+18,317,gold?20.8:23.5,151,bright);
  if(r.time){
    if(r.replay)word('Replay time',279,304,13.6,104,soft);
    word(r.time,279,r.replay?327:317,r.replay?22:26.3,100,bright)
  }
  return c;
}

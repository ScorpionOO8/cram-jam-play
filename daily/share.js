import {gameLink,longDate} from './model.js?v=227';
import {card,icon,resultInfo} from './illustration.js?v=227';

import {browserSender,shareResult,shareActions} from './compose.js?v=221';

export function caption(key,result,replay=false) {
  const r=resultInfo(key,result,replay);
  return ['Cram Jam '+(r.weekly?'Weekly Challenge':'Daily')+' #'+r.number,
    r.name,r.date,r.score,(replay?'Replay time ':'Time ')+r.time].join(' · ');
}
export async function picture(key,record,replay=false) {
  const c=await card(key,record,replay);
  c.setAttribute('role','img');
  c.setAttribute('aria-label',caption(key,record,replay));
  return c
}
export async function prepare(key,record,canvas) {
  const name='Cram Jam '+(key.weekly?'Challenge ':'Daily ')+key.day+'.png';
  const blob=await new Promise(res=>canvas.toBlob(res,'image/png'));
  return {blob,name,record}
}
export function share(key,prepared,open) {
  const url=gameLink(key);
  const title=key.weekly?'Cram Jam Weekly Challenge':'Cram Jam Daily';
  if(prepared){
    const {blob,name,first}=prepared;
    return shareResult(browserSender(blob,name,url,title),()=>{
      const panel=open('share',first?'Share first result':'Share result');
      shareActions(panel,{blob,name,url})
    })
  }
  // Sending an unsolved puzzle mustn't reveal its name, result or solution.
  function fallback(){
    const panel=open('share','Share puzzle');
    const box=document.createElement('div');box.className='sharebox';panel.append(box);
    const description=document.createElement('p');description.textContent=longDate(key);
    box.append(description);
    const input=document.createElement('input');
    input.readOnly=true;input.hidden=true;input.className='shareurl';input.value=url;input.setAttribute('aria-label','Puzzle link');
    input.addEventListener('click',()=>input.select());box.append(input);
    const copy=document.createElement('button');copy.className='gold';copy.innerHTML=icon('share')+'Copy link';box.append(copy);
    const notice=document.createElement('p');notice.className='detail notice';notice.setAttribute('role','status');box.append(notice);
    copy.onclick=async()=>{
      let ok=false;
      try{await navigator.clipboard.writeText(url);ok=true}catch{
        input.hidden=false;input.focus();input.select();
        try{ok=document.execCommand('copy')}catch{}
      }
      input.hidden=ok;notice.textContent=ok?'Link copied.':'Select and copy the link above.'
    };
  }
  try{
    const data={title,url};
    if(!navigator.share||navigator.canShare&&!navigator.canShare(data))return fallback();
    navigator.share(data).catch(e=>{if(e?.name!=='AbortError')fallback()})
  }catch{fallback()}
}

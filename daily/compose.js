export function browserSender(blob,name,url,title) {
  try {
    if(!navigator.share)return null;
    const data={title,url};
    if(blob){
      data.files=[new File([blob],name,{type:'image/png'})];
      if(!navigator.canShare)return null
    }
    if(navigator.canShare&&!navigator.canShare(data))return null;
    return ()=>navigator.share(data)
  }catch{return null}
}

// Call the system share sheet in the tap handler, while user activation is live.
let sharingResult=false;
export async function shareResult(send,fallback){
  if(sharingResult)return;
  if(!send)return fallback();
  sharingResult=true;
  try{
    if(await send()!=='failed')return
  }catch(e){
    if(e?.name==='AbortError')return
  }finally{sharingResult=false}
  fallback()
}

// Only browsers without working file sharing need manual actions.
export function shareActions(host,{blob,name,url}){
  const add=(parent,tag,css='',label='')=>{
    const el=document.createElement(tag);
    if(css)el.className=css;
    if(label)el.textContent=label;
    parent.append(el);return el
  };
  const fields=add(host,'div','result-draft');
  const manual=add(fields,'textarea','draft-manual');
  manual.readOnly=true;manual.rows=3;manual.hidden=true;manual.onclick=()=>manual.select();
  const primary=add(fields,'button','gold od-go draft-post');
  primary.textContent='Copy link';
  if(blob){
    const save=add(fields,'button','turquoise sec','Save card');
    save.onclick=()=>{
      const file=URL.createObjectURL(blob);
      const a=add(fields,'a');a.href=file;a.download=name;a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(file),30000)
    }
  }
  const notice=add(fields,'p','detail draft-notice');
  notice.setAttribute('role','status');
  async function copyLink(){
    let ok=false;
    try{await navigator.clipboard.writeText(url);ok=true}catch{
      manual.hidden=false;manual.value=url;
      manual.setAttribute('aria-label','Puzzle link');
      manual.focus();manual.select();
      try{ok=document.execCommand('copy')}catch{}
    }
    manual.hidden=ok;
    notice.textContent=ok?'Link copied.':'Select and copy the link above.'
  }
  primary.onclick=copyLink
}

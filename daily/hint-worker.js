import {makeBoard,solve} from './rules.js?v=237';
self.onmessage=({data:[points,mask,width,tags,hearts,holes,flies,clouds]})=>{
  const clues=Array((width+1)*(mask.length/width+1)).fill('.');
  for(const [pin,count] of points)clues[pin]=count;
  self.postMessage(solve(makeBoard({width,jars:clues.join(''),tags,hearts,holes,flies,clouds},{mask})))
};

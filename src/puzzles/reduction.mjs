// Fixed color frame, outer-turn reduction for even 4x4 cubes.
export function analyzeReduction(state){
 if(state.size!==4)throw Error("Reduction requires a 4x4 cube");
 const groups=new Map();
 for(const s of state.stickers){
  const k=s.p.join(",");
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(s);
 }
 const centers=Array(6).fill(0),edges=new Map();
 let corners=0;
 for(const pieces of groups.values()){
  const p=pieces[0].p;
  const boundary=p.filter(v=>v===0||v===3).length;
  if(pieces.length!==boundary)throw Error("Invalid piece geometry");
  if(boundary===1){
   const s=pieces[0],axis=s.n.findIndex(v=>v!==0),face=2*axis+(s.n[axis]<0?1:0);
   if(s.color===face)centers[face]++;
  }else if(boundary===2){
   const k=p.map(v=>v===0?"0":v===3?"3":"*").join(",");
   if(!edges.has(k))edges.set(k,[]);
   edges.get(k).push(pieces);
  }else if(boundary===3)corners++;
 }
 const paired=[...edges.values()].filter(wings=>wings.length===2&&signature(wings[0])===signature(wings[1])).length;
 const correct=centers.reduce((a,b)=>a+b,0);
 return {centers,correctCenters:correct,pairedEdges:paired,corners,ready:correct===24&&paired===12&&corners===8};
}
function signature(stickers){return stickers.map(s=>s.n.join(",")+":"+s.color).sort().join("|");}
export function reduceTo3(state){
 if(!analyzeReduction(state).ready)throw Error("Centers and edges must be reduced first");
 const stickers=new Map();
 for(const s of state.stickers){
  const p=s.p.map(v=>v===3?2:v===0?0:1);
  const k=p.join(",")+":"+s.n.join(",");
  const old=stickers.get(k);
  if(old&&old.color!==s.color)throw Error("Inconsistent reduced sticker");
  stickers.set(k,{p,n:[...s.n],color:s.color});
 }
 if(stickers.size!==54)throw Error("Invalid reduced cube");
 return {size:3,stickers:[...stickers.values()]};
}

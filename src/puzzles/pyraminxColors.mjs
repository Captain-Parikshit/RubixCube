import {edges} from "./pyraminx.mjs";
export function vertexSticker(v,face,shift){
 const others=[0,1,2,3].filter(k=>k!==v);
 if(v%2)others.reverse();
 return others[(others.indexOf(face)-shift+3)%3];
}
function complement(pair){
 const rest=[0,1,2,3].filter(v=>!pair.includes(v));
 const order=[...pair,...rest];let parity=0;
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(order[i]>order[j])parity^=1;
 if(parity)rest.reverse();
 return rest;
}
export function edgeSticker(state,slot,face){
 return complement(state.edges[slot])[complement(edges[slot]).indexOf(face)];
}

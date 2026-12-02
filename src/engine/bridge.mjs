import {faces,applyMoves,isSolved} from "../puzzles/cube.mjs";
export function encode(state){
 const {size,stickers}=state;
 if(![2,3].includes(size)||stickers.length!==6*size*size)throw Error("Unsupported state");
 const out=new Uint8Array(stickers.length).fill(255);
 for(const {p,n,color} of stickers){
  if(!Array.isArray(p)||p.length!==3||p.some(v=>!Number.isInteger(v)||v<0||v>=size)||!Array.isArray(n)||n.length!==3||n.filter(v=>v!==0).length!==1||n.some(v=>![-1,0,1].includes(v)))throw Error("Invalid sticker geometry");
  const axis=n.findIndex(v=>v!==0),f=2*axis+(n[axis]<0?1:0);
  if(p[axis] !== (n[axis]>0?size-1:0))throw Error("Invalid sticker surface");
  const i=f*size*size+p[(axis+1)%3]*size+p[(axis+2)%3];
  if(axis<0||!Number.isInteger(i)||i<0||i>=out.length||out[i]!==255||!Number.isInteger(color)||color<0||color>5)throw Error("Invalid sticker");
  out[i]=color;
 }
 return out;
}
export async function loadWasm(loader,options={}){
 const module=await loader(options);
 if(!(module.HEAPU8 instanceof Uint8Array))throw Error("WASM runtime missing HEAPU8");
 const api={get memory(){return {buffer:module.HEAPU8.buffer};}};
 for(const name of ["cubemind_version","cubemind_add","solver_input","solver_run","solver_length","solver_move","solver_visited","solver_expanded","solver_ms"])api[name]=module["_"+name];
 return api;
}
export function solve(wasm,state,{dfs=false,algorithm=dfs?"dfs":"bfs",nodes=20000,depth=5,ms=3000}={}){
 const input=encode(state);
 new Uint8Array(wasm.memory.buffer,wasm.solver_input(),input.length).set(input);
 const code=wasm.solver_run(state.size,({bfs:0,dfs:1,iddfs:2,bidirectional:3,astar:4,idastar:5,twophase:6}[algorithm]??-1),nodes,depth,ms);
 const status=["solved","timeout","node_limit","depth_limit","exhausted","unknown","invalid"][code]??"unknown";
 const moves=[];
 if(status==="solved"){
  const length=wasm.solver_length();
  if(!Number.isInteger(length)||length<0||length>(algorithm==="twophase"?30:12))throw Error("Invalid solution length");
  for(let i=0;i<length;i++){
   const m=wasm.solver_move(i);
   if(!Number.isInteger(m)||m<0||m>=18)throw Error("Invalid solver move");
   moves.push(faces[Math.floor(m/3)]+["","2","'"][m%3]);
  }
  if(!isSolved(applyMoves(state,moves)))throw Error("Independent solution validation failed");
 }
 return {status,moves,visited:wasm.solver_visited(),expanded:wasm.solver_expanded(),ms:wasm.solver_ms()};
}

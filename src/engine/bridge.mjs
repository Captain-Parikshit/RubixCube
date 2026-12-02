import {faces,applyMoves,isSolved} from "../puzzles/cube.mjs";
export function encode(state){
 const {size,stickers}=state;
 if(![2,3].includes(size)||stickers.length!==6*size*size)throw Error("Unsupported state");
 const out=new Uint8Array(stickers.length).fill(255);
 for(const {p,n,color} of stickers){
  const axis=n.findIndex(v=>v!==0),f=2*axis+(n[axis]<0?1:0);
  const i=f*size*size+p[(axis+1)%3]*size+p[(axis+2)%3];
  if(axis<0||!Number.isInteger(i)||i<0||i>=out.length||out[i]!==255||!Number.isInteger(color)||color<0||color>5)throw Error("Invalid sticker");
  out[i]=color;
 }
 return out;
}
export async function loadWasm(bytes){
 const module=await WebAssembly.compile(bytes);
 let exports;
 const imports={wasi_snapshot_preview1:{
  clock_time_get:(_id,_precision,ptr)=>{new DataView(exports.memory.buffer).setBigUint64(ptr,BigInt(Math.floor(performance.now()*1e6)),true);return 0;},
  proc_exit:code=>{throw Error("WASM exit "+code);},
  fd_write:()=>8,
  fd_close:()=>8,
  fd_seek:()=>8
 }};
 const instance=await WebAssembly.instantiate(module,imports);
 exports=instance.exports;
 if(typeof exports._initialize==="function")exports._initialize();
 return exports;
}
export function solve(wasm,state,{dfs=false,nodes=20000,depth=5,ms=3000}={}){
 const input=encode(state);
 new Uint8Array(wasm.memory.buffer,wasm.solver_input(),input.length).set(input);
 const code=wasm.solver_run(state.size,Number(dfs),nodes,depth,ms);
 const status=["solved","timeout","node_limit","depth_limit","exhausted","unknown","invalid"][code]??"unknown";
 const moves=[];
 if(status==="solved"){
  const length=wasm.solver_length();
  if(!Number.isInteger(length)||length<0||length>12)throw Error("Invalid solution length");
  for(let i=0;i<length;i++){
   const m=wasm.solver_move(i);
   if(!Number.isInteger(m)||m<0||m>=18)throw Error("Invalid solver move");
   moves.push(faces[Math.floor(m/3)]+["","2","'"][m%3]);
  }
  if(!isSolved(applyMoves(state,moves)))throw Error("Independent solution validation failed");
 }
 return {status,moves,visited:wasm.solver_visited(),expanded:wasm.solver_expanded(),ms:wasm.solver_ms()};
}

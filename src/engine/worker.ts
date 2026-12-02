import {loadWasm,solve} from "./bridge.mjs";
let engine:ReturnType<typeof loadWasm>|undefined;
self.onmessage=async(event)=>{
 try{
  engine??=fetch(import.meta.env.BASE_URL+"wasm/core.wasm").then(r=>{if(!r.ok)throw Error("WASM not built");return r.arrayBuffer();}).then(loadWasm);
  const wasm=await engine;
  self.postMessage(solve(wasm,event.data.state,event.data.options));
 }catch(error){engine=undefined;self.postMessage({status:"error",message:String(error)});}
};
export {};

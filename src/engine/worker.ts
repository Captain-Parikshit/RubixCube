import {loadWasm,solve} from "./bridge.mjs";
let engine:ReturnType<typeof loadWasm>|undefined;
self.onmessage=async(event)=>{
 try{
  const url=new URL(import.meta.env.BASE_URL+"wasm/core.mjs",self.location.origin).href;
  engine??=import(/* @vite-ignore */ url).then(m=>loadWasm(m.default));
  self.postMessage(solve(await engine,event.data.state,event.data.options));
 }catch(error){engine=undefined;self.postMessage({status:"error",message:String(error)});}
};
export {};

import {loadWasm,solve} from "./bridge.mjs";
import {solveReduced} from "./reduced.mjs";
let engine:ReturnType<typeof loadWasm>|undefined;
self.onmessage=async(event)=>{
 try{
  const url=new URL(import.meta.env.BASE_URL+"wasm/core.mjs",self.location.origin).href;
  engine??=import(/* @vite-ignore */ url).then(m=>loadWasm(m.default));
  const wasm=await engine;
  const {state,options}=event.data;
  self.postMessage(state.size===4?solveReduced(state,(virtual:Parameters<typeof solve>[1],limits:Parameters<typeof solve>[2])=>solve(wasm,virtual,limits),options):solve(wasm,state,options));
 }catch(error){engine=undefined;self.postMessage({status:"error",message:String(error)});}
};
export {};

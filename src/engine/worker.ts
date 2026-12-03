import {loadWasm,solve} from "./bridge.mjs";
import {solveReduced} from "./reduced.mjs";
import {solveCenters} from "../puzzles/centers.mjs";
import {applyMoves} from "../puzzles/cube.mjs";
import {analyzeReduction} from "../puzzles/reduction.mjs";
import {solveEdges} from "../puzzles/edges.mjs";
import {correctParity} from "../puzzles/correctParity.mjs";
import {solveFull4} from "./full4.mjs";
let engine:ReturnType<typeof loadWasm>|undefined;
self.onmessage=async(event)=>{
 try{
  const {state,options}=event.data;
  if(options.algorithm==="centers"){
   const result=solveCenters(state,options);
   if(result.status==="solved"&&analyzeReduction(applyMoves(state,result.moves)).correctCenters!==24)throw Error("Center solution validation failed");
   self.postMessage({...result,message:result.status==="solved"?"Centers only; edges and corners may remain unsolved":undefined});return;
  }
  if(options.algorithm==="edges"){
   const result=solveEdges(state,options);
   if(result.status==="solved"&&!analyzeReduction(applyMoves(state,result.moves)).ready)throw Error("Edge pairing validation failed");
   self.postMessage({...result,message:result.status==="solved"?"Edges paired; centers restored; parity may remain":undefined});return;
  }
  if(options.algorithm==="parity"){
   const result=correctParity(state);
   self.postMessage({...result,message:result.status==="solved"?"Parity corrected; cube may remain unsolved":result.message});return;
  }
  const url=new URL(import.meta.env.BASE_URL+"wasm/core.mjs",self.location.origin).href;
  engine??=import(/* @vite-ignore */ url).then(m=>loadWasm(m.default));
  const wasm=await engine;
  if(options.algorithm==="full4"){
   self.postMessage(solveFull4(state,(virtual:Parameters<typeof solve>[1],limits:Parameters<typeof solve>[2])=>solve(wasm,virtual,limits),options));return;
  }
  self.postMessage(state.size===4?solveReduced(state,(virtual:Parameters<typeof solve>[1],limits:Parameters<typeof solve>[2])=>solve(wasm,virtual,limits),options):solve(wasm,state,options));
 }catch(error){engine=undefined;self.postMessage({status:"error",message:String(error)});}
};
export {};

import {applyMoves,isSolved} from "../puzzles/cube.mjs";
import {analyzeReduction} from "../puzzles/reduction.mjs";
import {solveEdges} from "../puzzles/edges.mjs";
import {correctParity} from "../puzzles/correctParity.mjs";
import {solveReduced} from "./reduced.mjs";
export function solveFull4(state,solveVirtual,{depth=30,nodes=500000,ms=15000}={}){
 const start=performance.now(),moves=[];let current=state,visited=0,expanded=0;
 const result=(status,message)=>({status,message,moves:status==="solved"?moves:[],visited,expanded,ms:performance.now()-start});
 if(state.size!==4)return result("invalid","Expected 4x4");
 const remaining=()=>({nodes:nodes-visited,ms:Math.floor(ms-(performance.now()-start)),depth:depth-moves.length});
 function stage(name,run){
  const limits=remaining();
  if(limits.ms<1)return result("timeout",name);
  if(limits.nodes<1)return result("node_limit",name);
  if(limits.depth<0)return result("depth_limit",name);
  const r=run(limits);visited+=r.visited??0;expanded+=r.expanded??0;
  if(r.status!=="solved")return result(r.status,name+": "+(r.message??r.status));
  if(r.moves.length>limits.depth)return result("depth_limit",name);
  moves.push(...r.moves);current=applyMoves(current,r.moves);
  return null;
 }
 if(isSolved(current))return result("solved");
 if(!analyzeReduction(current).ready){
  const failure=stage("Reduction",l=>solveEdges(current,{...l,depth:Math.min(8,l.depth)}));if(failure)return failure;
 }
 if(!analyzeReduction(current).ready)return result("error","Reduction validation failed");
 const parityFailure=stage("Parity",()=>correctParity(current));if(parityFailure)return parityFailure;
 if(!isSolved(current)){
  const failure=stage("Two-phase",l=>solveReduced(current,solveVirtual,l));if(failure)return failure;
 }
 if(!isSolved(applyMoves(state,moves)))return result("error","Final 4x4 validation failed");
 if(performance.now()-start>ms)return result("timeout","Final validation");
 return result("solved");
}

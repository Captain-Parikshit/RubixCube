import {createServer} from "vite";
import {performance} from "node:perf_hooks";
const server=await createServer({server:{middlewareMode:true},appType:"custom"});
try {
 const {solveTpr4,alignSolved4,toFacelets4,convertTurns}=await server.ssrLoadModule("/src/engine/tpr4.ts");
 const {solved,scramble,applyMoves,isSolved}=await server.ssrLoadModule("/src/puzzles/cube.mjs");
 const {applyLayerTurn4,parseFacelets4,cube4ToFacelets}=await server.ssrLoadModule("/src/vendor/tpr/core/cube4.ts");
 const assert=(await import("node:assert/strict")).default;
 const base=solved(4);
 const rotations=[["Rw","Lw'"],["Uw","Dw'"],["Fw","Bw'"]];
 const orientations=[base],seen=new Set([toFacelets4(base)]);
 for(let i=0;i<orientations.length;i++)for(const rotation of rotations){
  const next=applyMoves(orientations[i],rotation),key=toFacelets4(next);
  if(!seen.has(key)){seen.add(key);orientations.push(next);}
 }
 assert.equal(orientations.length,24);
 for(const state of orientations){const moves=alignSolved4(state);assert.ok(moves!==null);assert.ok(isSolved(applyMoves(state,moves)));}
 assert.equal(alignSolved4(applyMoves(base,["R"])),null);
 for(const state of [base,applyMoves(base,["Rw","U","Fw'","L2"])]){
  const parsed=parseFacelets4(toFacelets4(state));assert.ok(parsed.ok);
  for(const face of ["R","L","U","D","F","B"])for(let from=1;from<=4;from++)for(let to=from;to<=4;to++)for(const turns of [1,2,3]){
   const move={face,from,to,turns};
   assert.equal(toFacelets4(applyMoves(state,convertTurns([move]))),cube4ToFacelets(applyLayerTurn4(parsed.value,move)),JSON.stringify(move));
  }
 }
 console.log("Orientation and layer-turn compatibility checks passed");
 let seed=20261203;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const count=Number(process.env.TPR_CASES_PER_LENGTH??10);
 let passed=0,total=0;
 for(const length of [10,20,40,60]){
  let successes=0;
  for(let i=0;i<count;i++){
   const moves=scramble(4,length,random),state=applyMoves(solved(4),moves);
   const start=performance.now();let result;
   try{result=solveTpr4(state,{ms:30000});}catch(error){result={status:"error",message:String(error)};}
   const verified=result.status==="solved"&&isSolved(applyMoves(state,result.moves));
   if(verified){successes++;passed++;}total++;
   console.log(JSON.stringify({type:"case",length,i,scramble:moves,status:result.status,verified,solutionLength:result.moves?.length,wallMs:performance.now()-start,message:result.message}));
  }
  console.log(JSON.stringify({type:"group",length,successes,total:count}));
 }
 console.log(JSON.stringify({type:"summary",passed,total}));
 if(passed!==total)process.exitCode=1;
}finally{await server.close();}

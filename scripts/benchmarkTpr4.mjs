import {createServer} from "vite";
import {performance} from "node:perf_hooks";
const server=await createServer({server:{middlewareMode:true},appType:"custom"});
try {
 const {solveTpr4}=await server.ssrLoadModule("/src/engine/tpr4.ts");
 const {solved,scramble,applyMoves,isSolved}=await server.ssrLoadModule("/src/puzzles/cube.mjs");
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

import {solvedPyraminx,applyPyraminx,isPyraminxSolved,vertices} from "../src/puzzles/pyraminx.mjs";
import {solvePyraminx,solvePyraminxBidirectional} from "../src/puzzles/pyraminxSolver.mjs";
let seed=123456;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const length of [3,5,7,10]){
 const totals=[solvePyraminx,solvePyraminxBidirectional].map(()=>({success:0,visited:0,ms:0}));
 for(let trial=0;trial<5;trial++){
  const scramble=[];let last=-1;
  for(let i=0;i<length;i++){let v;do{v=Math.floor(rand()*4);}while(v===last);last=v;scramble.push(vertices[v]+(rand()<.5?"'":""));}
  const state=applyPyraminx(solvedPyraminx(),scramble);
  for(const [i,solve] of [solvePyraminx,solvePyraminxBidirectional].entries()){
   const r=solve(state,{depth:15,nodes:200000,ms:3000});
   if(r.status==="solved"){if(!isPyraminxSolved(applyPyraminx(state,r.moves)))throw Error("Invalid benchmark solution");totals[i].success++;}
   totals[i].visited+=r.visited;totals[i].ms+=r.ms;
  }
 }
 console.log(JSON.stringify({length,trials:5,bfs:totals[0],bidirectional:totals[1]}));
}

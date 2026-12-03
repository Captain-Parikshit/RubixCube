import {solved,applyMoves,faces} from "../src/puzzles/cube.mjs";
import {solveEdges} from "../src/puzzles/edges.mjs";
import {analyzeReduction} from "../src/puzzles/reduction.mjs";
let seed=123456;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const length of [2,4,6,8]){
 let success=0,visited=0,duplicates=0,ms=0;
 for(let trial=0;trial<5;trial++){
  const moves=Array.from({length},()=>faces[Math.floor(random()*6)]+(random()<0.7?"w":"")+["","2","'"][Math.floor(random()*3)]);
  const state=applyMoves(solved(4),moves),r=solveEdges(state,{depth:8,nodes:100000,ms:3000});
  if(r.status==="solved"){if(!analyzeReduction(applyMoves(state,r.moves)).ready)throw Error("Incorrect reduction");success++;}
  visited+=r.visited;duplicates+=r.duplicates;ms+=r.ms;
 }
 console.log(JSON.stringify({length,trials:5,success,visited,duplicates,ms}));
}

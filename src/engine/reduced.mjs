import {reduceTo3} from "../puzzles/reduction.mjs";
import {analyzeParity} from "../puzzles/parity.mjs";
import {applyMoves,isSolved} from "../puzzles/cube.mjs";
export function solveReduced(state,solveVirtual,options){
 const virtual=reduceTo3(state);
 if(!analyzeParity(virtual).legal)return {status:"invalid",message:"Parity correction required"};
 const result=solveVirtual(virtual,{...options,algorithm:"twophase"});
 if(result.status==="solved"&&!isSolved(applyMoves(state,result.moves)))throw Error("4x4 solution validation failed");
 return result;
}

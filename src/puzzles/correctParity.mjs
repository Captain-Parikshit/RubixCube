import {applyMoves} from "./cube.mjs";
import {analyzeReduction,reduceTo3} from "./reduction.mjs";
import {analyzeParity} from "./parity.mjs";
// Fixed-frame parity macros; inner half turns expressed as wide + outer half turns.
export const pllMacro="Rw2 R2 U2 Rw2 R2 Uw2 Rw2 R2 Uw2 U2".split(" ");
export const ollMacro="Rw2 B2 U2 Lw U2 Rw' U2 Rw U2 F2 Rw F2 Lw' B2 Rw2".split(" ");
export function correctParity(state){
 const start=performance.now();
 if(!analyzeReduction(state).ready)return {status:"invalid",moves:[],message:"Reduction required"};
 const initial=analyzeParity(reduceTo3(state));
 if(initial.cornerTwist)return {status:"invalid",moves:[],message:"Invalid corner orientation"};
 // Try both macros and their compositions; accept only independently verified legal states.
 for(const moves of [[],ollMacro,pllMacro,[...ollMacro,...pllMacro],[...pllMacro,...ollMacro]]){
  const next=applyMoves(state,moves);
  if(analyzeReduction(next).ready&&analyzeParity(reduceTo3(next)).legal)return {status:"solved",moves,ms:performance.now()-start};
 }
 return {status:"error",moves:[],message:"No verified parity correction found"};
}

import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMoves} from "../src/puzzles/cube.mjs";
import {analyzeReduction,reduceTo3} from "../src/puzzles/reduction.mjs";
import {analyzeParity} from "../src/puzzles/parity.mjs";
import {correctParity,ollMacro,pllMacro} from "../src/puzzles/correctParity.mjs";
test("parity macros preserve reduction and independently correct parity",()=>{
 for(const macro of [ollMacro,pllMacro,[...ollMacro,...pllMacro]]){
  const s=applyMoves(solved(4),macro);
  assert.equal(analyzeReduction(s).ready,true);
  assert.equal(analyzeParity(reduceTo3(s)).legal,false);
  const r=correctParity(s);assert.equal(r.status,"solved");
  assert.equal(analyzeParity(reduceTo3(applyMoves(s,r.moves))).legal,true);
 }
});
test("parity correction leaves legal states unchanged",()=>{
 assert.deepEqual(correctParity(solved(4)).moves,[]);
 assert.equal(correctParity(applyMoves(solved(4),["Rw"])).status,"invalid");
});

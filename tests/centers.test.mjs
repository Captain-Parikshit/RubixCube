import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMoves} from "../src/puzzles/cube.mjs";
import {solveCenters} from "../src/puzzles/centers.mjs";
import {analyzeReduction} from "../src/puzzles/reduction.mjs";
test("bounded center search solves shallow wide scrambles",()=>{
 for(const moves of [[],["Rw"],["Rw","Uw"],["Fw2","Rw'"]]){
  const state=applyMoves(solved(4),moves),r=solveCenters(state,{depth:2,nodes:100000,ms:3000});
  assert.equal(r.status,"solved");assert.equal(analyzeReduction(applyMoves(state,r.moves)).correctCenters,24);
 }
});
test("center search respects node and depth limits",()=>{
 const state=applyMoves(solved(4),["Rw","Uw"]);
 assert.equal(solveCenters(state,{depth:0}).status,"depth_limit");
 assert.equal(solveCenters(state,{nodes:0}).status,"node_limit");
});

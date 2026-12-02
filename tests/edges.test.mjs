import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMoves} from "../src/puzzles/cube.mjs";
import {solveEdges} from "../src/puzzles/edges.mjs";
import {analyzeReduction} from "../src/puzzles/reduction.mjs";
test("edge search restores reduction for shallow wide scrambles",()=>{
 for(const moves of [[],["R","U"],["Rw"],["Rw","Uw"],["Fw2","Rw'"]]){
  const state=applyMoves(solved(4),moves),r=solveEdges(state,{depth:2,nodes:100000,ms:3000});
  assert.equal(r.status,"solved");assert.equal(analyzeReduction(applyMoves(state,r.moves)).ready,true);
 }
});
test("edge search respects limits",()=>{
 const state=applyMoves(solved(4),["Rw","Uw"]);
 assert.equal(solveEdges(state,{depth:0}).status,"depth_limit");
 assert.equal(solveEdges(state,{nodes:0}).status,"node_limit");
});

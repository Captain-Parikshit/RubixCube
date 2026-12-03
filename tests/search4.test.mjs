import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMoves} from "../src/puzzles/cube.mjs";
import {solveEdges} from "../src/puzzles/edges.mjs";
import {analyzeReduction} from "../src/puzzles/reduction.mjs";
test("duplicate pruning preserves shallow reduction solutions",()=>{
 for(const moves of [["Rw","U","Fw"],["Uw2","R","Bw'"],["Rw","Uw","Rw'"]]){
  const state=applyMoves(solved(4),moves),r=solveEdges(state,{depth:3,nodes:100000,ms:5000});
  assert.equal(r.status,"solved");assert.equal(analyzeReduction(applyMoves(state,r.moves)).ready,true);
  assert.ok(r.duplicates>=0);
 }
});

test("ordered reduction search validates mixed wide turns",()=>{
 for(const moves of [["Rw","Uw","Fw"],["Bw2","Lw","Dw'"],["R","Uw","F","Rw2"]]){
  const state=applyMoves(solved(4),moves),r=solveEdges(state,{depth:4,nodes:100000,ms:5000});
  assert.equal(r.status,"solved");assert.equal(analyzeReduction(applyMoves(state,r.moves)).ready,true);
 }
});

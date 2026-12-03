import test from "node:test";
import assert from "node:assert/strict";
import {solvedPyraminx,applyPyraminx,isPyraminxSolved} from "../src/puzzles/pyraminx.mjs";
import {solvePyraminx} from "../src/puzzles/pyraminxSolver.mjs";
test("Pyraminx BFS solves main turns and independent tips",()=>{
 for(const scramble of [[],["u","l'"],["U"],["R","L'","B","u"],["U","R","L","B","r'"]]){
  const state=applyPyraminx(solvedPyraminx(),scramble),r=solvePyraminx(state);
  assert.equal(r.status,"solved");assert.equal(isPyraminxSolved(applyPyraminx(state,r.moves)),true);
 }
});
test("Pyraminx BFS respects node and depth limits",()=>{
 const state=applyPyraminx(solvedPyraminx(),["U"]);
 assert.equal(solvePyraminx(state,{nodes:0}).status,"node_limit");
 assert.equal(solvePyraminx(state,{depth:0}).status,"depth_limit");
});

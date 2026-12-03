import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMoves,isSolved} from "../src/puzzles/cube.mjs";
import {solveFull4} from "../src/engine/full4.mjs";
test("full pipeline restores wide scramble",()=>{
 const state=applyMoves(solved(4),["Rw"]);
 const r=solveFull4(state,()=>assert.fail("No virtual solve required"));
 assert.equal(r.status,"solved");assert.equal(isSolved(applyMoves(state,r.moves)),true);
});
test("full pipeline delegates reduced state and verifies solution",()=>{
 const state=applyMoves(solved(4),["R"]);
 const r=solveFull4(state,(virtual,limits)=>{assert.equal(virtual.size,3);assert.equal(limits.algorithm,"twophase");return {status:"solved",moves:["R'"],visited:1};});
 assert.equal(r.status,"solved");assert.equal(r.visited,1);
});
test("full pipeline returns no partial solution on budget failure",()=>{
 const r=solveFull4(applyMoves(solved(4),["Rw"]),()=>assert.fail(),{nodes:0});
 assert.equal(r.status,"node_limit");assert.deepEqual(r.moves,[]);
});

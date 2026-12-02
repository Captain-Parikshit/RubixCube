import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMove,applyMoves,key,isSolved} from "../src/puzzles/cube.mjs";
import {analyzeReduction,reduceTo3} from "../src/puzzles/reduction.mjs";
test("solved 4x4 reduces to solved 3x3",()=>{
 const a=analyzeReduction(solved(4));
 assert.equal(a.correctCenters,24);assert.equal(a.pairedEdges,12);assert.equal(a.ready,true);
 assert.equal(key(reduceTo3(solved(4))),key(solved(3)));
});
test("outer turns commute with reduction",()=>{
 const moves=["R","U","F2","L'","D","B2"];
 assert.equal(key(reduceTo3(applyMoves(solved(4),moves))),key(applyMoves(solved(3),moves)));
});
test("wide turns disrupt reduction and inverse restores it",()=>{
 const s=applyMove(solved(4),"Rw");
 assert.equal(analyzeReduction(s).ready,false);
 assert.throws(()=>reduceTo3(s));
 assert.equal(isSolved(reduceTo3(applyMove(s,"Rw'"))),true);
});

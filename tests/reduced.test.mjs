import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMove,isSolved} from "../src/puzzles/cube.mjs";
import {solveReduced} from "../src/engine/reduced.mjs";
test("reduced solver validates lifted solution",()=>{
 const state=applyMove(solved(4),"R");
 const result=solveReduced(state,(virtual,options)=>{
  assert.equal(virtual.size,3);assert.equal(options.algorithm,"twophase");
  return {status:"solved",moves:["R'"]};
 },{});
 assert.equal(result.status,"solved");
 assert.throws(()=>solveReduced(state,()=>({status:"solved",moves:[]}),{}));
});
test("unreduced states never invoke solver",()=>{
 assert.throws(()=>solveReduced(applyMove(solved(4),"Rw"),()=>assert.fail("unexpected solver"),{}));
});

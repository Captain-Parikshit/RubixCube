import test from "node:test";
import assert from "node:assert/strict";
import {solvedPyraminx,turnPyraminx,applyPyraminx,isPyraminxSolved,invertPyraminx} from "../src/puzzles/pyraminx.mjs";
test("every Pyraminx move has order three and an inverse",()=>{
 for(const m of "ULRBulrb"){
  const s=solvedPyraminx();
  assert.equal(isPyraminxSolved(turnPyraminx(s,m)),false);
  assert.equal(isPyraminxSolved(applyPyraminx(s,[m,m,m])),true);
  assert.equal(isPyraminxSolved(applyPyraminx(s,[m,invertPyraminx(m)])),true);
 }
});
test("tip moves leave edges and axes unchanged",()=>{
 const s=solvedPyraminx(),n=turnPyraminx(s,"u");
 assert.deepEqual(n.edges,s.edges);assert.deepEqual(n.axes,s.axes);assert.deepEqual(s.tips,[0,0,0,0]);
});
test("mixed moves reverse without mutating initial state",()=>{
 const s=solvedPyraminx(),moves=["U","l","R'","B","u'","L"];
 assert.equal(isPyraminxSolved(applyPyraminx(applyPyraminx(s,moves),moves.slice().reverse().map(invertPyraminx))),true);
 assert.equal(isPyraminxSolved(s),true);
 assert.throws(()=>turnPyraminx(s,"X"));
});

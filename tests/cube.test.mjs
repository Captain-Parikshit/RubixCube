import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMove,applyMoves,invert,key,isSolved,scramble,faces} from "../src/puzzles/cube.mjs";
for(const size of [2,3,4,5]){
 const start=solved(size);
 test(size+" solved",()=>{assert.equal(start.stickers.length,6*size*size);assert.ok(isSolved(start));});
 for(const face of faces.flatMap(f=>size>=4?[f,f+"w"]:[f])){
  test(size+" "+face+" inverse",()=>assert.equal(key(applyMoves(start,[face,invert(face)])),key(start)));
  test(size+" "+face+" four turns",()=>assert.equal(key(applyMoves(start,Array(4).fill(face))),key(start)));
  test(size+" "+face+" half turns",()=>assert.equal(key(applyMoves(start,[face+"2",face+"2"])),key(start)));
  test(size+" "+face+" changes state",()=>assert.notEqual(key(applyMove(start,face)),key(start)));
 }
 test(size+" scramble reversal",()=>{
  let seed=42;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<30;i++){const moves=scramble(size,30,rng);const state=applyMoves(start,moves);
   assert.equal(new Set(state.stickers.map(s=>s.p.join(",")+":"+s.n.join(","))).size,6*size*size);
   assert.equal(key(applyMoves(state,moves.slice().reverse().map(invert))),key(start));}
 });
}
test("reject invalid notation",()=>assert.throws(()=>applyMove(solved(3),"X")));

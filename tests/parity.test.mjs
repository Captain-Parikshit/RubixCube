import test from "node:test";
import assert from "node:assert/strict";
import {solved,applyMoves} from "../src/puzzles/cube.mjs";
import {analyzeParity} from "../src/puzzles/parity.mjs";
import {reduceTo3} from "../src/puzzles/reduction.mjs";
test("legal outer turns preserve parity",()=>{
 let s=solved(4);
 for(const m of ["R","U","F","L2","D'","B","R2","F'"]){
  s=applyMoves(s,[m]);assert.equal(analyzeParity(reduceTo3(s)).legal,true);
 }
});
test("single flipped edge is detected",()=>{
 const s=solved(3),e=s.stickers.filter(s=>s.p.join(",")==="2,2,1");
 [e[0].color,e[1].color]=[e[1].color,e[0].color];
 assert.equal(analyzeParity(s).oll,true);
});
test("two swapped edges are detected",()=>{
 const s=solved(3);
 const a=s.stickers.find(s=>s.p.join(",")==="2,2,1"&&s.color===0);
 const b=s.stickers.find(s=>s.p.join(",")==="0,2,1"&&s.color===1);
 [a.color,b.color]=[b.color,a.color];
 assert.equal(analyzeParity(s).pll,true);assert.equal(analyzeParity(s).oll,false);
});

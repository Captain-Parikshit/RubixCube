import test from "node:test";
import assert from "node:assert/strict";
import {mirrorWidths,mirrorPieceDimensions} from "../src/puzzles/mirror.mjs";
import {solved,applyMove} from "../src/puzzles/cube.mjs";
test("mirror layers have unequal widths and equal total axis length",()=>{
 for(const w of mirrorWidths){assert.equal(new Set(w).size,3);assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-3)<1e-9);}
});
test("mirror corner dimensions follow cubie orientation",()=>{
 const s=solved(3),p=s.stickers.filter(x=>x.p.every(v=>v===2));
 const dims=mirrorPieceDimensions(p);
 assert.deepEqual(dims,[1.4,1.05,.85]);
 const moved=applyMove({size:3,stickers:p},"R");
 const rotated=mirrorPieceDimensions(moved.stickers);
 assert.deepEqual(rotated,[1.4,.85,1.05]);
});

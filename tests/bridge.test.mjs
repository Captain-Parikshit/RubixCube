import test from "node:test";
import assert from "node:assert/strict";
import {encode,solve,loadWasm} from "../src/engine/bridge.mjs";
import {solved,applyMove,faces} from "../src/puzzles/cube.mjs";
test("canonical serialization ignores sticker ordering",()=>{
 for(const size of [2,3]){
  const state=solved(size);
  assert.deepEqual([...encode(state)],faces.flatMap((_,i)=>Array(size*size).fill(i)));
  assert.deepEqual(encode({...state,stickers:[...state.stickers].reverse()}),encode(state));
 }
});
test("reject invalid geometry and duplicate slots",()=>{
 const state=solved(2);
 for(const sticker of [{...state.stickers[0],n:[1,1,0]},{...state.stickers[0],p:[0,0,0]},state.stickers[1]]){
  assert.throws(()=>encode({...state,stickers:[sticker,...state.stickers.slice(1)]}),/Invalid/);
 }
});
test("reject missing runtime memory",async()=>{
 await assert.rejects(loadWasm(async()=>({})),/HEAPU8/);
});
test("all 18 native move codes replay correctly",()=>{
 for(let i=0;i<18;i++){
  const move=faces[Math.floor(i/3)]+["","2","'"][i%3];
  const inverse=faces[Math.floor(i/3)]+["'","2",""][i%3];
  const state=applyMove(solved(3),inverse);
  const wasm={memory:{buffer:new ArrayBuffer(54)},solver_input:()=>0,solver_run:()=>0,solver_length:()=>1,solver_move:()=>i,solver_visited:()=>1,solver_expanded:()=>1,solver_ms:()=>0};
  assert.deepEqual(solve(wasm,state).moves,[move]);
  assert.throws(()=>solve(wasm,solved(3)),/validation failed/);
 }
});

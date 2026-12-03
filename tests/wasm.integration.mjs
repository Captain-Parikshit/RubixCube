import assert from "node:assert/strict";
import loader from "../public/wasm/core.mjs";
import {loadWasm,solve} from "../src/engine/bridge.mjs";
import {solved,applyMoves,isSolved} from "../src/puzzles/cube.mjs";
const wasm=await loadWasm(loader);
assert.equal(wasm.cubemind_version(),1);
assert.equal(wasm.cubemind_add(2,3),5);
for(const size of [2,3]){
 assert.deepEqual(solve(wasm,solved(size)).moves,[]);
 for(const sequence of [...["R","L","U","D","F","B"].flatMap(f=>["","2","'"].map(s=>[f+s])),["R","U"]]){
  const state=applyMoves(solved(size),sequence);
  const result=solve(wasm,state,{depth:2});
  assert.equal(result.status,"solved");
  assert.ok(isSolved(applyMoves(state,result.moves)));
 }
 assert.equal(solve(wasm,applyMoves(solved(size),["R"]),{depth:0}).status,"depth_limit");
 assert.equal(solve(wasm,applyMoves(solved(size),["R"]),{nodes:1}).status,"node_limit");
 assert.equal(wasm.solver_run(4,0,10,2,100),6);
 assert.equal(wasm.solver_length(),0);
}
console.log("WASM integration checks passed");

for(const size of [2,3]){
 const state=applyMoves(solved(size),["R","U"]);
 const result=solve(wasm,state,{algorithm:"iddfs",depth:2});
 assert.equal(result.status,"solved");
 assert.equal(result.moves.length,2);
 assert.ok(isSolved(applyMoves(state,result.moves)));
 assert.equal(solve(wasm,state,{algorithm:"iddfs",depth:1}).status,"depth_limit");
 assert.equal(solve(wasm,state,{algorithm:"iddfs",nodes:1}).status,"node_limit");
}

for(const size of [2,3]){
 const state=applyMoves(solved(size),["R","U","F","L"]);
 const result=solve(wasm,state,{algorithm:"bidirectional",depth:4});
 assert.equal(result.status,"solved");
 assert.equal(result.moves.length,4);
 assert.ok(isSolved(applyMoves(state,result.moves)));
 assert.equal(solve(wasm,state,{algorithm:"bidirectional",depth:3}).status,"depth_limit");
 assert.equal(solve(wasm,state,{algorithm:"bidirectional",nodes:1}).status,"node_limit");
}

for(const size of [2,3]){
 const state=applyMoves(solved(size),["R","U","F"]);
 const result=solve(wasm,state,{algorithm:"astar",depth:3});
 assert.equal(result.status,"solved");
 assert.equal(result.moves.length,3);
 assert.ok(isSolved(applyMoves(state,result.moves)));
 assert.equal(solve(wasm,state,{algorithm:"astar",depth:2}).status,"depth_limit");
 assert.equal(solve(wasm,state,{algorithm:"astar",depth:3,nodes:1}).status,"node_limit");
}

for(const size of [2,3]){
 assert.deepEqual(solve(wasm,solved(size),{algorithm:"idastar",depth:0}).moves,[]);
 const state=applyMoves(solved(size),["R","U","F"]);
 const result=solve(wasm,state,{algorithm:"idastar",depth:3});
 assert.equal(result.status,"solved");
 assert.equal(result.moves.length,3);
 assert.ok(isSolved(applyMoves(state,result.moves)));
 assert.equal(solve(wasm,state,{algorithm:"idastar",depth:2}).status,"depth_limit");
 assert.equal(solve(wasm,state,{algorithm:"idastar",depth:3,nodes:1}).status,"node_limit");
}

for(const moves of [[],["R"],["R","U","F"],["U","R2","D","F2","L2","U2"]]){
 const state=applyMoves(solved(3),moves);
 const r=solve(wasm,state,{algorithm:"twophase",depth:24,nodes:500000,ms:15000});
 assert.equal(r.status,"solved");
 assert.ok(isSolved(applyMoves(state,r.moves)));
}
assert.equal(solve(wasm,solved(2),{algorithm:"twophase"}).status,"invalid");
assert.equal(solve(wasm,applyMoves(solved(3),["R"]),{algorithm:"twophase",nodes:1,depth:24}).status,"node_limit");

 // Invalid ABI requests must clear any previous solution and permit recovery.
 assert.equal(wasm.solver_run(3,6,0,24,1000),6);
 assert.equal(wasm.solver_length(),0);
 assert.equal(wasm.solver_move(0),-1);
 const recovered=solve(wasm,applyMoves(solved(3),["R","U"]),{algorithm:"twophase",depth:24,nodes:500000,ms:15000});
 assert.equal(recovered.status,"solved");
 assert.ok(isSolved(applyMoves(applyMoves(solved(3),["R","U"]),recovered.moves)));

for(const algorithm of ["dfs","bfs","astar","idastar","twophase"]){
 const r=solve(wasm,solved(3),{algorithm,depth:30,nodes:200000,ms:0});
 assert.equal(r.status,"solved");
}

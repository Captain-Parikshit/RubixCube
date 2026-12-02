import test from "node:test";
import assert from "node:assert/strict";
import {benchmarkOptions,benchmarkRow} from "../src/engine/benchmark.mjs";
test("comparison uses equal limits and supported algorithms",()=>{
 assert.equal(benchmarkOptions(2).length,6);
 assert.equal(benchmarkOptions(3).length,7);
 for(const {depth,nodes,ms} of benchmarkOptions(3))assert.deepEqual({depth,nodes,ms},{depth:12,nodes:20000,ms:3000});
});
test("failed searches do not report a zero move solution",()=>{
 assert.equal(benchmarkRow("bfs",{status:"node_limit",moves:[]},10).length,null);
 assert.equal(benchmarkRow("bfs",{status:"solved",moves:[]},10).length,0);
});

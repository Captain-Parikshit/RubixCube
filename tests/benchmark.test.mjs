import test from "node:test";
import assert from "node:assert/strict";
import {benchmarkOptions,benchmarkRow} from "../src/engine/benchmark.mjs";
test("comparison uses equal limits and supported algorithms",()=>{
 assert.deepEqual(benchmarkOptions(2).map(o=>o.algorithm),["bfs","dfs","astar","idastar"]);
 assert.deepEqual(benchmarkOptions(3).map(o=>o.algorithm),["bfs","dfs","astar","idastar","twophase"]);
 for(const {depth,nodes,ms} of benchmarkOptions(3))assert.deepEqual({depth,nodes,ms},{depth:12,nodes:20000,ms:3000});
});
test("failed searches do not report a zero move solution",()=>{
 assert.equal(benchmarkRow("bfs",{status:"node_limit",moves:[]},10).length,null);
 assert.equal(benchmarkRow("bfs",{status:"solved",moves:[]},10).length,0);
});

test("custom comparison limits and CSV export",async()=>{
 const {benchmarkCsv}=await import("../src/engine/benchmark.mjs");
 assert.equal(benchmarkOptions(3,{depth:2,nodes:100,ms:50})[0].nodes,100);
 assert.equal(benchmarkCsv([benchmarkRow("bfs",{status:"solved",moves:[],visited:1,expanded:0,ms:0},2)]),"algorithm,status,length,visited,expanded,ms,wallMs\nbfs,solved,0,1,0,0,2\n");
});

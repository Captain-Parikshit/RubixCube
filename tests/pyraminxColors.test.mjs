import test from "node:test";
import assert from "node:assert/strict";
import {solvedPyraminx,turnPyraminx,edges,vertices} from "../src/puzzles/pyraminx.mjs";
import {vertexSticker,edgeSticker} from "../src/puzzles/pyraminxColors.mjs";
test("solved Pyraminx stickers match each face",()=>{
 const state=solvedPyraminx();
 for(let f=0;f<4;f++){
  for(let v=0;v<4;v++)if(v!==f)assert.equal(vertexSticker(v,f,0),f);
  edges.forEach((e,i)=>{if(!e.includes(f))assert.equal(edgeSticker(state,i,f),f);});
 }
});
test("main turns carry edge sticker colors with tetrahedral rotation",()=>{
 for(let v=0;v<4;v++){
  const others=[0,1,2,3].filter(k=>k!==v);if(v%2)others.reverse();
  const rotate=k=>k===v?v:others[(others.indexOf(k)+1)%3];
  const before=solvedPyraminx(),after=turnPyraminx(before,vertices[v]);
  edges.forEach((e,i)=>{
   if(!e.includes(v))return;
   const target=e.map(rotate),j=edges.findIndex(x=>target.every(k=>x.includes(k)));
   for(let f=0;f<4;f++)if(!e.includes(f))assert.equal(edgeSticker(after,j,rotate(f)),edgeSticker(before,i,f));
  });
 }
});

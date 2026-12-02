import test from "node:test";
import assert from "node:assert/strict";
import {turnGeometry,inLayer} from "../src/puzzles/turn.mjs";
import {solved,applyMove,faces} from "../src/puzzles/cube.mjs";
test("visual rotation agrees with logical sticker transforms",()=>{
 for(const size of [2,3,4,5])for(const f of faces)for(const suffix of ["","2","'"])for(const wide of size>=3?["","w"]:[""]){
  const move=f+wide+suffix,g=turnGeometry(size,move),state=solved(size),next=applyMove(state,move);
  const a=(g.axis+1)%3,b=(g.axis+2)%3,c=(size-1)/2;
  for(let i=0;i<state.stickers.length;i++){
   const s=state.stickers[i],p=[...s.p],n=[...s.n];
   if(inLayer(g,p)){
    const x=p[a]-c,y=p[b]-c,na=n[a],nb=n[b],cos=Math.cos(g.angle),sin=Math.sin(g.angle);
    p[a]=Math.round(x*cos-y*sin+c);p[b]=Math.round(x*sin+y*cos+c);
    n[a]=Math.round(na*cos-nb*sin)||0;n[b]=Math.round(na*sin+nb*cos)||0;
   }
   assert.deepEqual(p.map(v=>v||0),next.stickers[i].p.map(v=>v||0),move);assert.deepEqual(n,next.stickers[i].n.map(v=>v||0),move);
  }
 }
});

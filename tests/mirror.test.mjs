import test from "node:test";
import assert from "node:assert/strict";
import {mirrorWidths,mirrorPieceDimensions,mirrorPieceGeometry} from "../src/puzzles/mirror.mjs";
import {solved,applyMove,applyMoves,invert} from "../src/puzzles/cube.mjs";
test("mirror layers have unequal widths and equal total axis length",()=>{
 for(const w of mirrorWidths){assert.equal(new Set(w).size,3);assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-3)<1e-9);}
});
test("mirror corner dimensions follow cubie orientation",()=>{
 const s=solved(3),p=s.stickers.filter(x=>x.p.every(v=>v===2));
 const dims=mirrorPieceDimensions(p);
 assert.deepEqual(dims,[1.35,.75,1.2]);
 const moved=applyMove({size:3,stickers:p},"R");
 const rotated=mirrorPieceDimensions(moved.stickers);
 assert.deepEqual(rotated,[1.35,1.2,.75]);
});

test("corner geometry rotates about the fixed mechanical center",()=>{
 const p=solved(3).stickers.filter(x=>x.p.every(v=>v===2));
 const a=mirrorPieceGeometry(p,[2,2,2]);
 const moved=applyMove({size:3,stickers:p},"R").stickers;
 const b=mirrorPieceGeometry(moved,moved[0].p);
 assert.deepEqual(b.dimensions,[a.dimensions[0],a.dimensions[2],a.dimensions[1]]);
 assert.deepEqual(b.center,[a.center[0],a.center[2],-a.center[1]]);
});

test("all visible cubies rotate rigidly under every outer quarter turn",()=>{
 const initial=solved(3);
 for(const move of ["R","L","U","D","F","B"]){
  const axis="RLUDFB".indexOf(move)>>1,sign="RLUDFB".indexOf(move)%2?-1:1;
  const a=(axis+1)%3,b=(axis+2)%3;
  for(let x=0;x<3;x++)for(let y=0;y<3;y++)for(let z=0;z<3;z++){
   const p=[x,y,z];if(p[axis]!== (sign===1?2:0))continue;
   const stickers=initial.stickers.filter(s=>s.p.every((v,i)=>v===p[i]));
   const before=mirrorPieceGeometry(stickers,p);
   const next=applyMove({size:3,stickers},move).stickers;
   const after=mirrorPieceGeometry(next,next[0].p);
   const center=[...before.center],dims=[...before.dimensions];
   center[a]=sign*before.center[b];center[b]=-sign*before.center[a];
   dims[a]=before.dimensions[b];dims[b]=before.dimensions[a];
   assert.deepEqual(after.dimensions,dims);
   assert.ok(after.center.every((v,i)=>Math.abs(v-center[i])<1e-9));
  }
 }
});
test("solved cubies meet at common layer boundaries",()=>{
 const state=solved(3);
 for(let axis=0;axis<3;axis++)for(let layer=0;layer<2;layer++){
  const p=[2,2,2];p[axis]=layer;const q=[...p];q[axis]++;
  const geometry=p=>mirrorPieceGeometry(state.stickers.filter(s=>s.p.every((v,i)=>v===p[i])),p);
  const a=geometry(p),b=geometry(q);
  assert.ok(Math.abs(a.center[axis]+a.dimensions[axis]/2-b.center[axis]+b.dimensions[axis]/2)<1e-9);
 }
});

test("mixed scramble and inverse restore every visible cubie geometry",()=>{
 const original=solved(3),moves=["R","U","F'","L2","D","B'","R2","U'"];
 const restored=applyMoves(applyMoves(original,moves),moves.slice().reverse().map(invert));
 const geometry=state=>{
  const groups=new Map();
  for(const s of state.stickers){const k=s.p.join(",");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(s);}
  return [...groups].map(([k,stickers])=>[k,mirrorPieceGeometry(stickers,stickers[0].p)]).sort((a,b)=>a[0].localeCompare(b[0]));
 };
 assert.deepEqual(geometry(restored),geometry(original));
});

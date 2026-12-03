// Unequal layer widths along each solved axis, normalized to a 3-unit cube.
export const mirrorWidths=[[0.65,0.95,1.4],[1.25,0.7,1.05],[0.8,1.35,0.85]];
export function mirrorPieceDimensions(stickers){
 const dimensions=[0,0,0],used=new Set();
 for(const s of stickers){
  const homeAxis=Math.floor(s.color/2),worldAxis=s.n.findIndex(v=>v!==0);
  dimensions[worldAxis]=mirrorWidths[homeAxis][s.color%2?0:2];used.add(homeAxis);
 }
 const missing=mirrorWidths.map((w,i)=>({w,i})).filter(({i})=>!used.has(i));
 for(let i=0;i<3;i++)if(!dimensions[i])dimensions[i]=missing.shift().w[1];
 return dimensions;
}

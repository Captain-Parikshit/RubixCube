// Vertices U,L,R,B; edges are unordered vertex pairs.
// An edge orientation is represented by its ordered endpoint colors.
export const vertices=["U","L","R","B"];
export const edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
export function solvedPyraminx(){return {tips:[0,0,0,0],axes:[0,0,0,0],edges:edges.map(e=>[...e])};}
export function turnPyraminx(state,move){
 if(!/^[ULRBulrb]'?$/.test(move))throw Error("Invalid Pyraminx move");
 const v=vertices.indexOf(move[0].toUpperCase()),tip=move[0]===move[0].toLowerCase(),steps=move.endsWith("'")?2:1;
 const next={tips:[...state.tips],axes:[...state.axes],edges:state.edges.map(e=>[...e])};
 next.tips[v]=(next.tips[v]+steps)%3;
 if(tip)return next;
 next.axes[v]=(next.axes[v]+steps)%3;
 const others=[0,1,2,3].filter(x=>x!==v);
 // Alternate vertex cycle handedness to keep all turns consistent with tetrahedral orientation.
 if(v%2)others.reverse();
 for(let step=0;step<steps;step++){
  const old=next.edges.map(e=>[...e]);
  for(let i=0;i<3;i++){
   const a=others[i],b=others[(i+1)%3];
   const from=edges.findIndex(e=>e.includes(v)&&e.includes(a)),to=edges.findIndex(e=>e.includes(v)&&e.includes(b));
   const value=old[from];
   next.edges[to]=edges[from][0]===v=== (edges[to][0]===v)?[...value]:[value[1],value[0]];
  }
 }
 return next;
}
export const applyPyraminx=(state,moves)=>moves.reduce(turnPyraminx,state);
export const pyraminxKey=state=>JSON.stringify([state.tips,state.axes,state.edges]);
export const isPyraminxSolved=state=>pyraminxKey(state)===pyraminxKey(solvedPyraminx());
export const invertPyraminx=move=>move.endsWith("'")?move[0]:move+"'";

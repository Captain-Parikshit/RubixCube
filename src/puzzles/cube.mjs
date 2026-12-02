// Surface stickers carry position and outward normal. State updates are immutable.
export const faces = ["R","L","U","D","F","B"];
const normals=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export const colors=["#d22","#f80","#fff","#ed0","#0b5","#26f"];
export function solved(size){
 if(!Number.isInteger(size)||size<2||size>5)throw new Error("Unsupported size");
 const stickers=[];
 for(let f=0;f<6;f++){
  const normal=normals[f],axis=Math.floor(f/2),a=(axis+1)%3,b=(axis+2)%3;
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
   const p=[0,0,0];p[axis]=f%2===0?size-1:0;p[a]=i;p[b]=j;
   stickers.push({p,n:[...normal],color:f});
  }
 }
 return {size,stickers};
}
export function applyMove(state,move){
 const match=/^([RLUDFB])(w?)(2|')?$/.exec(move);
 if(!match)throw new Error("Invalid move: "+move);
 const f=faces.indexOf(match[1]),axis=Math.floor(f/2),sign=f%2===0?1:-1;
 const width=match[2]?2:1,m=state.size-1;
 if(width>=state.size)throw new Error("Invalid wide move");
 const a=(axis+1)%3,b=(axis+2)%3;
 const turns=match[3]==="2"?2:match[3]==="'"?3:1;
 return {...state,stickers:state.stickers.map(s=>{
  if(sign>0?s.p[axis]<state.size-width:s.p[axis]>=width)return s;
  const p=[...s.p],n=[...s.n];
  for(let i=0;i<turns;i++){
   const pa=p[a],pb=p[b],na=n[a],nb=n[b];
   p[a]=sign>0?pb:m-pb;p[b]=sign>0?m-pa:pa;
   n[a]=sign*nb;n[b]=-sign*na;
  }
  return {...s,p,n};
 })};
}
export function invert(move){return move.endsWith("2")?move:move.endsWith("'")?move.slice(0,-1):move+"'";}
export function key(state){return state.stickers.map(s=>s.p.join(",")+":"+s.n.join(",")+":"+s.color).sort().join("|");}
export function isSolved(state){return state.stickers.every(s=>s.n.every((v,i)=>v===normals[s.color][i]));}
export function scramble(size,length,random=Math.random){
 if(!Number.isInteger(length)||length<0||length>200)throw new Error("Invalid scramble length");
 const moves=[];let previous="";
 for(let i=0;i<length;i++){
  const candidates=faces.filter(f=>f!==previous);
  const face=candidates[Math.floor(random()*candidates.length)];
  previous=face;
  const wide=size>=4&&random()<0.35?"w":"";
  moves.push(face+wide+["","'","2"][Math.floor(random()*3)]);
 }
 return moves;
}
export function applyMoves(state,moves){return moves.reduce(applyMove,state);}
export function materialColors(state,x,y,z){
 const result=Array(6).fill("#171717");
 for(const s of state.stickers){
  if(s.p[0]===x&&s.p[1]===y&&s.p[2]===z){
   const f=normals.findIndex(n=>n.every((v,i)=>v===s.n[i]));
   result[f]=colors[s.color];
  }
 }
 return result;
}

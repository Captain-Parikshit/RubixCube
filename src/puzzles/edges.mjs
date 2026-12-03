import {solved,applyMove,faces} from "./cube.mjs";
const slots=solved(4).stickers.filter(s=>s.p.filter(v=>v===0||v===3).length<3);
const key=s=>s.p.join(",")+":"+s.n.join(",");
const index=new Map(slots.map((s,i)=>[key(s),i]));
const moves=faces.flatMap(f=>["","w"].flatMap(w=>["","2","'"].map(t=>f+w+t)));
const transitions=moves.map(m=>applyMove({size:4,stickers:slots},m).stickers.map(s=>index.get(key(s))));
const centers=[],groups=new Map();
for(let i=0;i<slots.length;i++){
 const s=slots[i],p=s.p;
 if(p.filter(v=>v===0||v===3).length===1){centers.push(i);continue;}
 const k=p.map(v=>v===0?0:v===3?3:"*").join(",")+":"+s.n.join(",");
 if(!groups.has(k))groups.set(k,[]);
 groups.get(k).push(i);
}
const pairs=[...groups.values()];
export function edgeState(state){
 if(state.size!==4)throw Error("Edge search requires 4x4");
 const out=Array(slots.length).fill(-1);
 for(const s of state.stickers){const i=index.get(key(s));if(i!==undefined)out[i]=s.color;}
 if(out.includes(-1))throw Error("Missing stickers");
 return out;
}
export function solveEdges(state,{depth=4,nodes=100000,ms=3000}={}){
 const initial=edgeState(state),start=performance.now(),path=[];let visited=0,expanded=0;
 const elapsed=()=>performance.now()-start;
 const h=c=>{
  let wrong=0,unpaired=0;
  for(const i of centers)wrong+=Number(c[i]!==slots[i].color);
  for(const [a,b] of pairs)unpaired+=Number(c[a]!==c[b]);
  return Math.max(Math.ceil(wrong/8),Math.ceil(unpaired/8));
 };
 const seen=new Map();let duplicates=0;
 function visit(c,left,last){
  if(elapsed()>=ms)return "timeout";
  if(visited>=nodes)return "node_limit";
  visited++;
  const lower=h(c);if(!lower)return "solved";if(lower>left)return "depth_limit";
  const key=c.join("")+":"+Math.floor(last/3);
  if((seen.get(key)??-1)>=left){duplicates++;return "depth_limit";}
  if(seen.size<100000)seen.set(key,left);
  expanded++;
  const candidates=[];
  for(let j=0;j<moves.length;j++){
   if(last>=0&&Math.floor(last/3)===Math.floor(j/3))continue;
   const next=c.slice();for(let i=0;i<c.length;i++)next[transitions[j][i]]=c[i];
   if(next.every((v,i)=>v===c[i]))continue;
   candidates.push({j,next,score:h(next)});
  }
  candidates.sort((a,b)=>a.score-b.score||a.j-b.j);
  for(const {j,next} of candidates){
   path.push(moves[j]);const status=visit(next,left-1,j);
   if(status!=="depth_limit")return status;
   path.pop();
  }
  return "depth_limit";
 }
 let status="depth_limit";
 for(let bound=h(initial);bound<=depth;bound++){seen.clear();status=visit(initial,bound,-1);if(status!=="depth_limit")break;}
 return {status,moves:status==="solved"?path:[],visited,expanded,duplicates,ms:elapsed()};
}

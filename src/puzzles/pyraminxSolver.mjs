import {solvedPyraminx,turnPyraminx,applyPyraminx,isPyraminxSolved,invertPyraminx,vertices} from "./pyraminx.mjs";
const key=s=>JSON.stringify([s.axes,s.edges]);
const moves=vertices.flatMap(v=>[v,v+"'"]);
export function solvePyraminx(state,{depth=15,nodes=200000,ms=3000}={}){
 const start=performance.now();let visited=0,expanded=0;
 const result=(status,moves=[])=>({status,moves,visited,expanded,ms:performance.now()-start});
 const goal=key(solvedPyraminx()),initial=key(state);
 const queue=[{state,path:[]}],seen=new Set([initial]);let head=0;
 while(head<queue.length){
  if(performance.now()-start>=ms)return result("timeout");
  if(visited>=nodes)return result("node_limit");
  const entry=queue[head++];visited++;
  if(key(entry.state)===goal){
   const tips=entry.state.tips.flatMap((t,i)=>t?[vertices[i].toLowerCase()+(t===1?"'":"")]:[]);
   const path=[...entry.path,...tips];
   if(path.length>depth)return result("depth_limit");
   if(!isPyraminxSolved(applyPyraminx(state,path)))throw Error("Pyraminx solution validation failed");
   return result("solved",path);
  }
  if(entry.path.length>=depth)continue;
  expanded++;
  for(const m of moves){
   const next=turnPyraminx(entry.state,m),k=key(next);
   if(seen.has(k))continue;
   seen.add(k);queue.push({state:next,path:[...entry.path,m]});
  }
 }
 return result("depth_limit");
}

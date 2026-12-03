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

export function solvePyraminxBidirectional(state,{depth=15,nodes=200000,ms=3000}={}){
 const start=performance.now();let visited=0,expanded=0;
 const result=(status,moves=[])=>({status,moves,visited,expanded,ms:performance.now()-start});
 const goal=solvedPyraminx();
 const maps=[new Map([[key(state),[]]]),new Map([[key(goal),[]]])];
 let fronts=[[{state,path:[]}],[{state:goal,path:[]}]],levels=[0,0];
 function finish(path){
  const end=applyPyraminx(state,path);
  const tips=end.tips.flatMap((t,i)=>t?[vertices[i].toLowerCase()+(t===1?"'":"")]:[]);
  const all=[...path,...tips];
  if(all.length>depth)return result("depth_limit");
  if(!isPyraminxSolved(applyPyraminx(state,all)))throw Error("Pyraminx bidirectional validation failed");
  return result("solved",all);
 }
 if(ms<=0)return result("timeout");
 if(nodes<=0)return result("node_limit");
 if(key(state)===key(goal))return finish([]);
 while(fronts[0].length&&fronts[1].length&&levels[0]+levels[1]<depth){
  const side=fronts[0].length<=fronts[1].length?0:1,nextFront=[];
  for(const entry of fronts[side]){
   if(performance.now()-start>=ms)return result("timeout");
   if(visited>=nodes)return result("node_limit");
   visited++;expanded++;
   for(const m of moves){
    const next=turnPyraminx(entry.state,m),k=key(next);
    if(maps[side].has(k))continue;
    const path=[...entry.path,m];maps[side].set(k,path);
    const other=maps[1-side].get(k);
    if(other!==undefined){
     const forward=side===0?path:other,backward=side===0?other:path;
     return finish([...forward,...backward.slice().reverse().map(invertPyraminx)]);
    }
    nextFront.push({state:next,path});
   }
  }
  fronts[side]=nextFront;levels[side]++;
 }
 return result("depth_limit");
}

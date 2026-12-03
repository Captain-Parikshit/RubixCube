import PyraminxView from "./PyraminxView";
import {useState,useRef,useEffect} from "react";
import {solvedPyraminx,turnPyraminx,applyPyraminx,isPyraminxSolved,vertices,edges} from "./puzzles/pyraminx.mjs";
type State=ReturnType<typeof solvedPyraminx>;
type Result={status:string,moves?:string[],visited?:number,ms?:number,message?:string};
const colors=["#e6ce26","#d94343","#30a65c","#287bd1"];
export default function Pyraminx(){
 const [history,setHistory]=useState<State[]>([solvedPyraminx()]);
 const [cursor,setCursor]=useState(0),[algorithm,setAlgorithm]=useState("bidirectional");
 const [result,setResult]=useState<Result|null>(null),[busy,setBusy]=useState(false);
 const worker=useRef<Worker|null>(null);
 const state=history[cursor];
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);}
 useEffect(()=>()=>worker.current?.terminate(),[]);
 function change(next:State){cancel();setResult(null);setHistory([...history.slice(0,cursor+1),next]);setCursor(cursor+1);}
 function navigate(i:number){cancel();setResult(null);setCursor(i);}
 function solve(){
  cancel();setResult(null);setBusy(true);
  const w=new Worker(new URL("./engine/pyraminxWorker.ts",import.meta.url),{type:"module"});worker.current=w;
  w.onmessage=e=>{if(worker.current!==w)return;setResult(e.data);cancel();};
  w.onerror=e=>{if(worker.current!==w)return;setResult({status:"error",message:e.message});cancel();};
  w.postMessage({state,algorithm});
 }
 const faces=[0,1,2,3].map(face=>{
  const vs=[0,1,2,3].filter(v=>v!==face);
  const x=face%2*160+80,y=Math.floor(face/2)*145+8;
  const pts=[[x,y],[x-72,y+125],[x+72,y+125]];
  const center=[x,y+83];
  return <g key={face}><polygon points={pts.map(p=>p.join(",")).join(" ")} fill={colors[face]} stroke="#222" strokeWidth="2"/>
   {vs.map((v,i)=>{const p=pts[i],a=pts[(i+1)%3],b=pts[(i+2)%3],mix=(q:number[],t:number)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];const others=[0,1,2,3].filter(k=>k!==v);const shift=state.tips[v];const color=colors[others[(others.indexOf(face)+shift)%3]];return <g key={v}><polygon points={[p,mix(a,1/3),mix(b,1/3)].map(q=>q.join(",")).join(" ")} fill={color} stroke="#222"/><text x={p[0]+(center[0]-p[0])*.22} y={p[1]+(center[1]-p[1])*.22+4} textAnchor="middle" fontSize="10" fill="#111">{vertices[v]}</text></g>;})}
   {vs.map((v,i)=>{const w=vs[(i+1)%3],e=edges.findIndex(pair=>pair.includes(v)&&pair.includes(w)),piece=state.edges[e],a=pts[i],b=pts[(i+1)%3];const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];return <g key={e}><circle cx={mid[0]*.8+center[0]*.2} cy={mid[1]*.8+center[1]*.2} r="13" fill="#222"/><text x={mid[0]*.8+center[0]*.2} y={mid[1]*.8+center[1]*.2+4} fill="white" textAnchor="middle" fontSize="10">{piece.map(k=>vertices[k]).join("")}</text></g>;})}
   <text x={x} y={y+79} textAnchor="middle" fill="#111" fontSize="12">{vs.map(v=>state.axes[v]).join(" · ")}</text></g>;
 });
 return <section><h2>Pyraminx workspace</h2><PyraminxView state={state}/><svg viewBox="0 0 320 290" role="img" aria-label="Pyraminx state diagram" style={{width:"100%",maxWidth:440}}>{faces}</svg>
 <p role="status">{isPyraminxSolved(state)?"Pyraminx solved":"Pyraminx scrambled"}</p>
 <div>{[...vertices,...vertices.map(v=>v.toLowerCase())].flatMap(v=>[v,v+"'"]).map(m=><button key={m} onClick={()=>change(turnPyraminx(state,m))}>{m}</button>)}</div>
 <button onClick={()=>change(applyPyraminx(state,Array.from({length:10},()=>vertices[Math.floor(Math.random()*4)]+(Math.random()<.5?"'":""))))}>Scramble Pyraminx</button>
 <button disabled={cursor===0} onClick={()=>navigate(cursor-1)}>Undo</button><button disabled={cursor===history.length-1} onClick={()=>navigate(cursor+1)}>Redo</button><button onClick={()=>change(solvedPyraminx())}>Reset</button>
 <label>Algorithm <select value={algorithm} onChange={e=>{cancel();setResult(null);setAlgorithm(e.target.value);}}><option value="bfs">BFS</option><option value="bidirectional">Bidirectional BFS</option></select></label>
 <button disabled={busy} onClick={solve}>Solve Pyraminx</button><button disabled={!busy} onClick={cancel}>Cancel</button>
 {busy&&<p role="status">Searching…</p>}{result&&<div role="status"><p>{result.status==="solved"?"Verified Pyraminx solution":result.status} {result.message}</p><p>{result.moves?.join(" ")}</p><p>Visited: {result.visited} · {result.ms?.toFixed(1)} ms</p>{result.status==="solved"&&!!result.moves?.length&&<button onClick={()=>change(applyPyraminx(state,result.moves!))}>Apply solution</button>}</div>}</section>;
}

import PyraminxView from "./PyraminxView";
import {useState,useRef,useEffect} from "react";
import {solvedPyraminx,turnPyraminx,applyPyraminx,isPyraminxSolved,vertices} from "./puzzles/pyraminx.mjs";
type State=ReturnType<typeof solvedPyraminx>;
type Result={status:string,moves?:string[],visited?:number,ms?:number,message?:string};
export default function Pyraminx(){
 const [history,setHistory]=useState<State[]>([solvedPyraminx()]);
 const [cursor,setCursor]=useState(0),[algorithm,setAlgorithm]=useState("bidirectional");
 const [result,setResult]=useState<Result|null>(null),[busy,setBusy]=useState(false);
 const worker=useRef<Worker|null>(null);
 const [depth,setDepth]=useState(15),[nodes,setNodes]=useState(200000),[ms,setMs]=useState(3000);
 const [speed,setSpeed]=useState(400),[playing,setPlaying]=useState(false);
 const [animation,setAnimation]=useState<{move:string;duration:number}|undefined>();
 const timer=useRef<ReturnType<typeof setInterval>|null>(null);
 function stopPlayback(){if(timer.current!==null)clearInterval(timer.current);timer.current=null;setPlaying(false);setAnimation(undefined);}
 function play(){if(!result?.moves?.length)return;cancel();stopPlayback();const moves=[...result.moves];const prefix=history.slice(0,cursor+1);let next=state,i=0;setPlaying(true);setAnimation({move:moves[0],duration:speed});timer.current=setInterval(()=>{next=turnPyraminx(next,moves[i++]);prefix.push(next);setHistory([...prefix]);setCursor(prefix.length-1);if(i===moves.length){stopPlayback();setResult(null);}else setAnimation({move:moves[i],duration:speed});},speed);}
 const state=history[cursor];
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);}
 useEffect(()=>()=>{worker.current?.terminate();if(timer.current!==null)clearInterval(timer.current);},[]);
 function change(next:State){stopPlayback();cancel();setResult(null);setHistory([...history.slice(0,cursor+1),next]);setCursor(cursor+1);}
 function navigate(i:number){stopPlayback();cancel();setResult(null);setCursor(i);}
 function solve(){
  stopPlayback();cancel();setResult(null);setBusy(true);
  const w=new Worker(new URL("./engine/pyraminxWorker.ts",import.meta.url),{type:"module"});worker.current=w;
  w.onmessage=e=>{if(worker.current!==w)return;setResult(e.data);cancel();};
  w.onerror=e=>{if(worker.current!==w)return;setResult({status:"error",message:e.message});cancel();};
  w.postMessage({state,algorithm,limits:{depth,nodes,ms}});
 }
 return <section><h2>Pyraminx workspace</h2><div className="solver-dashboard pyraminx-dashboard"><div className="puzzle-panel"><PyraminxView state={state} animation={animation}/>
 <p role="status">{isPyraminxSolved(state)?"Pyraminx solved":"Pyraminx scrambled"}</p>
 <div className="pyraminx-controls">{[...vertices,...vertices.map(v=>v.toLowerCase())].flatMap(v=>[v,v+"'"]).map(m=><button key={m} onClick={()=>change(turnPyraminx(state,m))}>{m}</button>)}</div>
 <button onClick={()=>change(applyPyraminx(state,Array.from({length:10},()=>vertices[Math.floor(Math.random()*4)]+(Math.random()<.5?"'":""))))}>Scramble Pyraminx</button>
 <button disabled={cursor===0} onClick={()=>navigate(cursor-1)}>Undo</button><button disabled={cursor===history.length-1} onClick={()=>navigate(cursor+1)}>Redo</button><button onClick={()=>change(solvedPyraminx())}>Reset</button>
 </div><div className="analysis-panel"><section><h3>Pyraminx solver</h3><label>Playback interval <input type="range" min={100} max={1000} step={100} value={speed} disabled={playing} onChange={e=>setSpeed(Number(e.target.value))}/>{speed} ms</label><button disabled={!playing} onClick={()=>{stopPlayback();setResult(null);}}>Stop playback</button><label>Algorithm <select value={algorithm} disabled={playing||busy} onChange={e=>{cancel();setResult(null);setAlgorithm(e.target.value);}}><option value="bfs">BFS</option><option value="bidirectional">Bidirectional BFS</option></select></label>
 <label>Maximum depth <input type="number" min={0} max={30} value={depth} onChange={e=>setDepth(Math.max(0,Math.min(30,Number(e.target.value))))}/></label><label>Node budget <input type="number" min={1} max={500000} value={nodes} onChange={e=>setNodes(Math.max(1,Math.min(500000,Number(e.target.value))))}/></label><label>Time budget (ms) <input type="number" min={1} max={30000} value={ms} onChange={e=>setMs(Math.max(1,Math.min(30000,Number(e.target.value))))}/></label><button disabled={busy||playing} onClick={solve}>Solve Pyraminx</button><button disabled={!busy} onClick={cancel}>Cancel</button>
 {busy&&<p role="status">Searching…</p>}{result&&<div role="status"><p>{result.status==="solved"?"Verified Pyraminx solution":result.status} {result.message}</p><p>{result.moves?.join(" ")}</p><p>Visited: {result.visited} · {result.ms?.toFixed(1)} ms</p>{result.status==="solved"&&!!result.moves?.length&&<><button disabled={playing} onClick={()=>change(applyPyraminx(state,result.moves!))}>Apply solution</button><button disabled={playing} onClick={play}>Play solution</button></>}</div>}</section></div></div></section>;
}

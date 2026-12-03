import {useEffect,useRef,useState} from "react";
import {solved} from "./puzzles/cube.mjs";
import {benchmarkOptions,benchmarkRow,benchmarkCsv} from "./engine/benchmark.mjs";
type State=ReturnType<typeof solved>;
type Row=ReturnType<typeof benchmarkRow>&{moves:string[]};
const names:Record<string,string>={dfs:"DFS",bfs:"BFS",astar:"A*",idastar:"IDA*",twophase:"Kociemba"};
export function Benchmark({state,runId,onBusy,onPlay,onApply}:{state:State;runId:number;onBusy:(v:boolean)=>void;onPlay:(m:string[])=>void;onApply:(m:string[])=>void}){
 const [rows,setRows]=useState<Row[]>([]),[busy,setBusy]=useState(false),[selected,setSelected]=useState("");
 const [active,setActive]=useState(""),[stopped,setStopped]=useState(false);
 const [depth,setDepth]=useState(20),[nodes,setNodes]=useState(1000000);
 const worker=useRef<Worker|null>(null),lastRun=useRef(0);
 const ids=benchmarkOptions(state.size).map(o=>o.algorithm).sort((a,b)=>Object.keys(names).indexOf(a)-Object.keys(names).indexOf(b));
 const valid=Number.isInteger(depth)&&depth>=0&&depth<=30&&Number.isInteger(nodes)&&nodes>=1&&nodes<=1000000;
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);setActive("");onBusy(false);}
 useEffect(()=>{cancel();setStopped(false);setRows([]);setSelected("");return()=>{worker.current?.terminate();worker.current=null;};},[state]);
 function run(){
  if(!valid)return;
  cancel();setRows([]);setSelected("");setBusy(true);onBusy(true);
  const options=ids.map(algorithm=>({algorithm,depth,nodes,ms:0}));
  let i=0;
  const w=new Worker(new URL("./engine/worker.ts",import.meta.url),{type:"module"});worker.current=w;
  let started=0;
  function next(){setActive(options[i].algorithm);started=performance.now();w.postMessage({state,options:options[i]});}
  w.onmessage=e=>{if(worker.current!==w)return;const row={...benchmarkRow(options[i].algorithm,e.data,performance.now()-started),moves:e.data.status==="solved"?[...e.data.moves]:[]};setRows(r=>[...r,row]);if(++i===options.length)cancel();else next();};
  w.onerror=()=>{if(worker.current!==w)return;setRows(r=>[...r,{...benchmarkRow(options[i].algorithm,{status:"error"},performance.now()-started),moves:[]}]);setStopped(true);cancel();};
  next();
 }
 useEffect(()=>{if(runId!==lastRun.current){lastRun.current=runId;run();}},[runId]);
 function download(){const url=URL.createObjectURL(new Blob([benchmarkCsv(rows)],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download="cubemind-benchmark.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function status(id:string,r?:Row){return r?r.status.replaceAll("_"," "):busy?(active===id?"Searching…":"Waiting…"):stopped?"Stopped":"Ready";}
 function indicator(id:string,r?:Row){return <>{!r&&busy&&active===id&&<span className="comparison-spinner" aria-hidden="true"/>}{status(id,r)}</>;}
 const chosen=rows.find(r=>r.algorithm===selected);
 return <section className="benchmark"><h3>Algorithm results</h3><div className="algorithm-cards">{ids.map(id=>{const r=rows.find(x=>x.algorithm===id);return <button className="algorithm-card" key={id} aria-pressed={selected===id} disabled={!r} onClick={()=>setSelected(id)}><strong>{names[id]}</strong><span>{indicator(id,r)}</span><span>Depth: {r?.length??"—"}</span><span>Visited: {r?.visited??"—"}</span><span>Expanded: {r?.expanded??"—"}</span><span>Time: {r?.ms?.toFixed(2)??"—"} ms</span></button>;})}</div>
 {chosen&&<div className="solution-detail"><h4>{names[chosen.algorithm]} solution</h4><p>{chosen.status==="solved"?"Verified solution":chosen.status}</p><p>{chosen.status==="solved"?chosen.moves.join(" ")||"Already solved":"No solution found within the search budget."}</p>{chosen.moves.length>0&&<><button disabled={busy} onClick={()=>onPlay(chosen.moves)}>Play solution</button><button disabled={busy} onClick={()=>onApply(chosen.moves)}>Apply solution</button></>}</div>}
 <h3>Algorithm comparison</h3><p>Algorithms search the same state sequentially without a time limit. All algorithms use the same node budget, up to 1,000,000. Depth shown is the solution move count, not the maximum search depth.</p><div className="comparison-limits"><label>Comparison depth <input type="number" min={0} max={30} disabled={busy} value={depth} onChange={e=>setDepth(Number(e.target.value))}/></label><label>Comparison nodes <input type="number" min={1} max={1000000} disabled={busy} value={nodes} onChange={e=>setNodes(Number(e.target.value))}/></label><span>No time limit</span></div>{!valid&&<p role="alert">Enter valid comparison limits before solving.</p>}<button disabled={!busy} onClick={()=>{setStopped(true);cancel();}}>Stop search</button><p role="status">{busy?"Comparing algorithms…":rows.length?rows.filter(r=>r.status==="solved").length+" / "+ids.length+" solved":""}</p><div className="benchmark-scroll"><table><thead><tr>{["Algorithm","Status","Moves","Visited","Expanded","Search ms","Wall ms"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{ids.map(id=>{const r=rows.find(x=>x.algorithm===id);return <tr key={id}><td>{names[id]}</td><td data-status={r?.status??(busy&&active===id?"searching":stopped?"stopped":"waiting")}>{indicator(id,r)}</td><td>{r?.length??"—"}</td><td>{r?.visited??"—"}</td><td>{r?.expanded??"—"}</td><td>{r?.ms?.toFixed(2)??"—"}</td><td>{r?.wallMs.toFixed(2)??"—"}</td></tr>;})}</tbody></table></div>{rows.length>0&&<button disabled={busy} onClick={download}>Export benchmark CSV</button>}</section>;
}

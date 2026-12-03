import {useEffect,useRef,useState} from "react";
import {solved} from "./puzzles/cube.mjs";
import {benchmarkOptions,benchmarkRow,benchmarkCsv} from "./engine/benchmark.mjs";
type State=ReturnType<typeof solved>;
const algorithmLabel=(id:string)=>({bfs:"BFS",dfs:"DFS",astar:"A*",idastar:"IDA*",twophase:"Kociemba two-phase"} as Record<string,string>)[id]??id;
type Row=ReturnType<typeof benchmarkRow>;
export function Benchmark({state}:{state:State}){
 const [rows,setRows]=useState<Row[]>([]);
 const [busy,setBusy]=useState(false);
 const [depth,setDepth]=useState(12),[nodes,setNodes]=useState(20000),[ms,setMs]=useState(3000);
 const valid=Number.isInteger(depth)&&depth>=0&&depth<=12&&Number.isInteger(nodes)&&nodes>=1&&nodes<=20000&&Number.isInteger(ms)&&ms>=1&&ms<=10000;
 const worker=useRef<Worker|null>(null);
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);}
 useEffect(()=>{cancel();setRows([]);return()=>{worker.current?.terminate();worker.current=null;};},[state]);
 function run(){
  cancel();setRows([]);setBusy(true);
  const options=benchmarkOptions(state.size,{depth,nodes,ms});let i=0;
  const w=new Worker(new URL("./engine/worker.ts",import.meta.url),{type:"module"});worker.current=w;
  let started=performance.now();
  function next(){started=performance.now();w.postMessage({state,options:options[i]});}
  w.onmessage=e=>{if(worker.current!==w)return;const row=benchmarkRow(options[i].algorithm,e.data,performance.now()-started);setRows(r=>[...r,row]);if(++i===options.length)cancel();else next();};
  w.onerror=()=>{if(worker.current!==w)return;const row=benchmarkRow(options[i].algorithm,{status:"error"},performance.now()-started);setRows(r=>[...r,row]);cancel();};
  next();
 }
 function download(){
  const url=URL.createObjectURL(new Blob([benchmarkCsv(rows)],{type:"text/csv"}));
  const a=document.createElement("a");a.href=url;a.download="cubemind-benchmark.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 const max=Math.max(1,...rows.map(r=>r.visited??0));
 return <section className="benchmark"><h3>Algorithm comparison</h3><p>Same cube and equal search limits. A node limit means the search exhausted its budget. Wall time includes worker overhead and WASM loading.</p><label>Comparison depth <input type="number" min={0} max={12} disabled={busy} value={depth} onChange={e=>setDepth(Number(e.target.value))}/></label><label>Comparison nodes <input type="number" min={1} max={20000} disabled={busy} value={nodes} onChange={e=>setNodes(Number(e.target.value))}/></label><label>Comparison time (ms) <input type="number" min={1} max={10000} disabled={busy} value={ms} onChange={e=>setMs(Number(e.target.value))}/></label><button disabled={busy||!valid} onClick={run}>Compare algorithms</button><button disabled={!busy} onClick={cancel}>Cancel comparison</button><p role="status">{busy?"Comparing algorithms…":rows.length?rows.filter(r=>r.status==="solved").length+" / "+rows.length+" solved":""}</p><div className="benchmark-scroll"><table><thead><tr>{["Algorithm","Status","Moves","Visited","Expanded","Search ms","Wall ms"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.algorithm}><td>{algorithmLabel(r.algorithm)}</td><td data-status={r.status}>{r.status.replaceAll("_"," ")}</td><td>{r.length??"—"}</td><td>{r.visited??"—"}</td><td>{r.expanded??"—"}</td><td>{r.ms?.toFixed(2)??"—"}</td><td>{r.wallMs.toFixed(2)}</td></tr>)}</tbody></table></div>{rows.length>0&&<><button disabled={busy} onClick={download}>Export benchmark CSV</button><h4>Visited nodes</h4>{rows.map(r=><div key={r.algorithm} className="benchmark-bar"><span>{algorithmLabel(r.algorithm)}: {r.visited??"—"}</span><meter min={0} max={max} value={r.visited??0}/></div>)}</>}</section>;
}

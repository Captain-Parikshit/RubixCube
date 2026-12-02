import {useEffect,useRef,useState} from "react";
import {solved} from "./puzzles/cube.mjs";
import {benchmarkOptions,benchmarkRow} from "./engine/benchmark.mjs";
type State=ReturnType<typeof solved>;
type Row=ReturnType<typeof benchmarkRow>;
export function Benchmark({state}:{state:State}){
 const [rows,setRows]=useState<Row[]>([]);
 const [busy,setBusy]=useState(false);
 const worker=useRef<Worker|null>(null);
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);}
 useEffect(()=>{cancel();setRows([]);return()=>{worker.current?.terminate();worker.current=null;};},[state]);
 function run(){
  cancel();setRows([]);setBusy(true);
  const options=benchmarkOptions(state.size);let i=0;
  const w=new Worker(new URL("./engine/worker.ts",import.meta.url),{type:"module"});worker.current=w;
  let started=performance.now();
  function next(){started=performance.now();w.postMessage({state,options:options[i]});}
  w.onmessage=e=>{if(worker.current!==w)return;const row=benchmarkRow(options[i].algorithm,e.data,performance.now()-started);setRows(r=>[...r,row]);if(++i===options.length)cancel();else next();};
  w.onerror=()=>{if(worker.current!==w)return;setRows(r=>[...r,benchmarkRow(options[i].algorithm,{status:"error"},performance.now()-started)]);cancel();};
  next();
 }
 return <section className="benchmark"><h3>Algorithm comparison</h3><p>Same current cube, depth 12, 20,000 nodes and 3 seconds per algorithm. Wall time includes worker overhead; first run includes WASM loading.</p><button disabled={busy} onClick={run}>Compare algorithms</button><button disabled={!busy} onClick={cancel}>Cancel comparison</button><p role="status">{busy?"Comparing algorithms…":rows.length?rows.filter(r=>r.status==="solved").length+" / "+rows.length+" solved":""}</p><div className="benchmark-scroll"><table><thead><tr>{["Algorithm","Status","Moves","Visited","Expanded","Search ms","Wall ms"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.algorithm}><td>{r.algorithm}</td><td>{r.status}</td><td>{r.length??"—"}</td><td>{r.visited??"—"}</td><td>{r.expanded??"—"}</td><td>{r.ms?.toFixed(2)??"—"}</td><td>{r.wallMs.toFixed(2)}</td></tr>)}</tbody></table></div></section>;
}

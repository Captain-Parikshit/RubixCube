import {mirrorPieceGeometry} from "./puzzles/mirror.mjs";
import Pyraminx from "./Pyraminx";
import type {ReactElement} from "react";
import {useState,useEffect,useReducer,useRef} from "react";
import {createRoot} from "react-dom/client";
import {Group} from "three";
import {turnGeometry,inLayer} from "./puzzles/turn.mjs";
import {Canvas,useFrame} from "@react-three/fiber";
import {OrbitControls} from "@react-three/drei";
import {puzzles,algorithms} from "./puzzles/registry";
import {solved,applyMove,applyMoves,scramble,isSolved,materialColors,faces,invert} from "./puzzles/cube.mjs";
import "./style.css";
import {Benchmark} from "./Benchmark";
import {analyzeReduction,reduceTo3} from "./puzzles/reduction.mjs";
import {analyzeParity} from "./puzzles/parity.mjs";
type State=ReturnType<typeof solved>;
type SolverResult={status:string;moves?:string[];visited?:number;expanded?:number;ms?:number;message?:string};
type History={state:State;past:State[];future:State[];notation:string[]};
type Action={type:"playback";state:State}|{type:"move";move:string}|{type:"scramble";moves:string[]}|{type:"undo"|"redo"|"reset"};
function initial(size:number):History{return {state:solved(size),past:[],future:[],notation:[]};}
function reducer(h:History,a:Action):History{
 switch(a.type){
 case "playback":return {...h,state:a.state,past:[...h.past,h.state],future:[],notation:[]};
 case "move":return {...h,state:applyMove(h.state,a.move),past:[...h.past,h.state],future:[],notation:[]};
 case "scramble":return {...h,state:applyMoves(h.state,a.moves),past:[...h.past,h.state],future:[],notation:a.moves};
 case "undo":return h.past.length?{state:h.past[h.past.length-1],past:h.past.slice(0,-1),future:[h.state,...h.future],notation:[]}:h;
 case "redo":return h.future.length?{state:h.future[0],past:[...h.past,h.state],future:h.future.slice(1),notation:[]}:h;
 case "reset":return initial(h.state.size);
 }
}
type Turn={move:string;started:number;duration:number};
function Cube({state,turn,mirror=false}:{state:State;turn:Turn|null;mirror?:boolean}) {
 const size=state.size;
 const pieces:ReactElement[]=[],moving:ReactElement[]=[];
 const pivot=useRef<Group>(null);
 const geometry=turn?turnGeometry(size,turn.move):null;
 useFrame(()=>{
  if(!pivot.current)return;
  pivot.current.rotation.set(0,0,0);
  if(turn&&geometry){
   const t=Math.min(1,Math.max(0,(performance.now()-turn.started)/turn.duration));
   const angle=geometry.angle*t*t*(3-2*t);
   pivot.current.rotation.set(geometry.axis===0?angle:0,geometry.axis===1?angle:0,geometry.axis===2?angle:0);
  }
 });
 for(let x=0;x<size;x++)for(let y=0;y<size;y++)for(let z=0;z<size;z++){
 if(x!==0&&x!==size-1&&y!==0&&y!==size-1&&z!==0&&z!==size-1)continue;
 const colors=materialColors(state,x,y,z);
 const shape=mirror?mirrorPieceGeometry(state.stickers.filter(s=>s.p[0]===x&&s.p[1]===y&&s.p[2]===z),[x,y,z]):null;
 const dims=shape?.dimensions??[1,1,1];
 const pos:[number,number,number]=shape?shape.center as [number,number,number]:[(x-(size-1)/2)*1.02,(y-(size-1)/2)*1.02,(z-(size-1)/2)*1.02];
 (geometry&&inLayer(geometry,[x,y,z])?moving:pieces).push(<mesh key={x+","+y+","+z} position={pos}><boxGeometry args={mirror?[dims[0]-.04,dims[1]-.04,dims[2]-.04]:[.96,.96,.96]}/>{colors.map((color,i)=><meshStandardMaterial key={i} attach={"material-"+i} color={mirror?(color==="#171717"?color:"#b9bdc4"):color} metalness={mirror?.65:0} roughness={mirror?.35:.7}/>)}</mesh>);
 }
 return <group scale={3/size}>{pieces}<group ref={pivot}>{moving}</group></group>;
}
function Workspace({size,quality,mirror=false}:{size:number;quality:string;mirror?:boolean}){
 const [h,rawDispatch]=useReducer(reducer,size,initial);
 const [comparisonState,setComparisonState]=useState<State|null>(null);
 const [revision,setRevision]=useState(0);
 function dispatch(a:Action){if(a.type!=="playback"){setComparisonState(null);setRevision(n=>n+1);setPlayback(null);}rawDispatch(a);}
 const [length,setLength]=useState(10);
 const [runId,setRunId]=useState(0);
 const [comparing,setComparing]=useState(false);
 const [wide,setWide]=useState(false);
 const viewport=useRef<HTMLDivElement>(null);
 const [error,setError]=useState("");
 const algorithm="twophase";
 const [depth,setDepth]=useState(size===4?30:3);
 const [nodes,setNodes]=useState(size===4?500000:20000);
 const [ms,setMs]=useState(size===4?15000:3000);
 const [result,setResult]=useState<SolverResult|null>(null);
 const [busy,setBusy]=useState(false);
 const [playback,setPlayback]=useState<{moves:string[];index:number;expected:State;running:boolean}|null>(null);
 const [speed,setSpeed]=useState(400);
 const [turn,setTurn]=useState<(Turn&{state:State})|null>(null);
 const reduction=size===4?analyzeReduction(h.state):null;
 const parity=reduction?.ready?analyzeParity(reduceTo3(h.state)):null;
 const activePlayback=playback?.expected===h.state?playback:null;
 function previousPlayback(){
  if(!activePlayback||activePlayback.index===0)return;
  setTurn(null);
  const expected=applyMove(h.state,invert(activePlayback.moves[activePlayback.index-1]));
  dispatch({type:"playback",state:expected});
  setPlayback({...activePlayback,expected,index:activePlayback.index-1,running:false});
 }
 function stepPlayback(){
  if(!activePlayback||activePlayback.index>=activePlayback.moves.length)return;
  setTurn(null);
  const move=activePlayback.moves[activePlayback.index];
  const expected=applyMove(h.state,move);
  dispatch({type:"playback",state:expected});
  setPlayback({...activePlayback,expected,index:activePlayback.index+1,running:activePlayback.running&&activePlayback.index+1<activePlayback.moves.length});
 }
 useEffect(()=>{
  if(playback&&playback.expected!==h.state){setPlayback(null);return;}
  if(!activePlayback?.running){setTurn(null);return;}
  setTurn({move:activePlayback.moves[activePlayback.index],started:performance.now(),duration:speed,state:h.state});
  const timer=window.setTimeout(stepPlayback,speed);
  return()=>window.clearTimeout(timer);
 },[playback,h.state,speed]);
 const worker=useRef<Worker|null>(null);
 const requestState=useRef<State|null>(null);
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);}
 useEffect(()=>{cancel();setResult(null);requestState.current=null;return()=>{worker.current?.terminate();worker.current=null;};},[h.state]);
 function start(mode=algorithm){
  setPlayback(null);cancel();setResult(null);setBusy(true);requestState.current=h.state;
  const w=new Worker(new URL("./engine/worker.ts",import.meta.url),{type:"module"});worker.current=w;
  w.onmessage=(e:MessageEvent<SolverResult>)=>{if(worker.current!==w)return;setResult(e.data);cancel();};
  w.onerror=(e)=>{if(worker.current!==w)return;setResult({status:"error",message:e.message});cancel();};
  w.postMessage({state:h.state,options:(mode==="centers"||mode==="edges")?{algorithm:mode,depth:Math.min(depth,8),nodes,ms}:{algorithm:mode,depth,nodes,ms}});
 }
 const twoPhase=algorithm==="twophase";
 const maxDepth=twoPhase?30:12,maxNodes=twoPhase?2000000:20000,maxMs=twoPhase?30000:10000;
 const validLimits=Number.isInteger(depth)&&depth>=0&&depth<=maxDepth&&Number.isInteger(nodes)&&nodes>=1&&nodes<=maxNodes&&Number.isInteger(ms)&&ms>=1&&ms<=maxMs;
 async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await viewport.current?.requestFullscreen();}catch(e){setError(String(e));}}
 useEffect(()=>{
 const handler=(e:KeyboardEvent)=>{
 if(e.repeat||e.metaKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLTextAreaElement||(e.target instanceof HTMLElement&&e.target.isContentEditable))return;
 const k=e.key.toUpperCase();
 if(e.ctrlKey&&(k==="Z"||k==="Y")){e.preventDefault();dispatch({type:k==="Y"||e.shiftKey?"redo":"undo"});return;}
 if(e.ctrlKey)return;
 if(k==="M"&&!e.altKey){e.preventDefault();void fullscreen();return;}
 if(faces.includes(k)){e.preventDefault();dispatch({type:"move",move:k+(wide&&size>=4?"w":"")+(e.altKey?"2":e.shiftKey?"'":"")});}
 };
 window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);
 },[size,wide]);
 return <div className="solver-dashboard"><div className="puzzle-panel"><div ref={viewport} className="viewport" aria-label={mirror?"Mirror Cube preview":"Cube preview"}><Canvas camera={{position:[6,5,7],fov:45}} dpr={quality==="Low"?1:quality==="High"?[1,2]:[1,1.5]}><ambientLight intensity={1.5}/><directionalLight position={[5,8,6]} intensity={2}/><Cube mirror={mirror} state={h.state} turn={turn?.state===h.state&&activePlayback?.running?turn:null}/><OrbitControls enablePan={false}/></Canvas><button className="expand" onClick={()=>void fullscreen()}>Full screen / exit</button></div>
 <p role="status">{isSolved(h.state)?"Solved":"Scrambled"} · {h.past.length} actions</p>
 <div className="controls"><label>Scramble length <input type="number" min={1} max={100} value={length} onChange={e=>setLength(Number(e.target.value))}/></label><button disabled={!Number.isInteger(length)||length<1||length>100} onClick={()=>dispatch({type:"scramble",moves:scramble(size,length)})}>Scramble</button><button disabled={!h.past.length} onClick={()=>dispatch({type:"undo"})}>Undo</button><button disabled={!h.future.length} onClick={()=>dispatch({type:"redo"})}>Redo</button><button onClick={()=>dispatch({type:"reset"})}>Reset</button></div>
 {h.notation.length>0&&<p className="notation">{h.notation.join(" ")}</p>}
 {size>=4&&<label><input type="checkbox" checked={wide} onChange={e=>setWide(e.target.checked)}/> Wide turns</label>}
 <div className="moves">{faces.map(f=><div key={f}>{["","'","2"].map(s=>{const move=f+(wide&&size>=4?"w":"")+s;return <button key={s} onClick={()=>dispatch({type:"move",move})}>{move}</button>})}</div>)}</div>
 {size<=3&&<button className="solve-all" disabled={comparing||!!activePlayback?.running} onClick={()=>{setPlayback(null);setComparisonState(h.state);setRunId(n=>n+1);}}>Solve Cube</button>}
 </div><div className="analysis-panel">{(size===4||activePlayback)&&<section className="solver-controls"><h3>{size===4?"4×4 state solver":"Solution playback"}</h3>{size===4&&<><label>Depth <input type="number" min={0} max={maxDepth} value={depth} onChange={e=>setDepth(Number(e.target.value))}/></label><label>Node limit <input type="number" min={1} max={maxNodes} value={nodes} onChange={e=>setNodes(Number(e.target.value))}/></label><label>Time limit (ms) <input type="number" min={1} max={maxMs} value={ms} onChange={e=>setMs(Number(e.target.value))}/></label><button disabled={busy||!!activePlayback?.running||!validLimits||(size===4&&!parity?.legal)} onClick={()=>start()}>{size===4?"Solve reduced 4×4":"Solve current state"}</button><button disabled={!busy} onClick={()=>{cancel();setResult({status:"cancelled"});}}>Cancel</button>{size===4&&<button disabled={busy||!!activePlayback?.running||!validLimits||reduction?.correctCenters===24} onClick={()=>start("centers")}>Solve centers (depth ≤ 8)</button>}{size===4&&<button disabled={busy||!!activePlayback?.running||!validLimits||reduction?.ready} onClick={()=>start("edges")}>Pair edges (depth ≤ 8)</button>}{size===4&&<button disabled={busy||!!activePlayback?.running||!parity||parity.legal} onClick={()=>start("parity")}>Correct parity</button>}{size===4&&<button disabled={busy||!!activePlayback?.running||!validLimits} onClick={()=>start("full4")}>Solve full 4×4</button>}{busy&&<p role="status">Searching…</p>}{result&&requestState.current===h.state&&<div role="status"><p>{result.status==="solved"?(result.message?.startsWith("Centers only")?"Verified center solution":result.message?.startsWith("Edges paired")?"Verified edge pairing":result.message?.startsWith("Parity corrected")?"Verified parity correction":"Verified solution"):result.status} {result.message}</p>{result.moves&&<p>{result.moves.join(" ")||"Already solved"}</p>}{result.visited!==undefined&&<p>Visited: {result.visited} · Expanded: {result.expanded} · {result.ms?.toFixed(1)} ms</p>}{result.status==="solved"&&!!result.moves?.length&&<button onClick={()=>dispatch({type:"scramble",moves:result.moves!})}>Apply solution</button>}{result.status==="solved"&&!!result.moves?.length&&<button onClick={()=>setPlayback({moves:[...result.moves!],index:0,expected:h.state,running:true})}>Play solution</button>}</div>}</>}{activePlayback&&<div className="playback-controls"><p role="status">Playback {activePlayback.index} / {activePlayback.moves.length}{activePlayback.index===activePlayback.moves.length?" · Complete":""}</p><p>{activePlayback.moves.map((move,i)=><span key={i} style={{fontWeight:i===activePlayback.index?"bold":"normal",opacity:i<activePlayback.index ? 0.5 : 1}}>{move} </span>)}</p><label>Playback delay (ms) <input type="range" min={100} max={1500} step={100} value={speed} onChange={e=>setSpeed(Number(e.target.value))}/></label><button disabled={activePlayback.index===activePlayback.moves.length} onClick={()=>setPlayback({...activePlayback,running:!activePlayback.running})}>{activePlayback.running?"Pause playback":"Resume playback"}</button><button disabled={activePlayback.index===0} onClick={previousPlayback}>Previous move</button><button disabled={activePlayback.running||activePlayback.index===activePlayback.moves.length} onClick={stepPlayback}>Next move</button><button onClick={()=>setPlayback(null)}>Stop playback</button></div>}<p>{size===4?"Full 4×4 uses TPR with the time limit after table initialization; depth and node limits apply to the other searches.":"Search is bounded; deep scrambles may exceed the limits."}</p></section>}
 {size<=3&&<Benchmark state={comparisonState??h.state} revision={revision} runId={runId} onBusy={setComparing} onPlay={moves=>{const origin=comparisonState??h.state;if(origin!==h.state)rawDispatch({type:"playback",state:origin});setPlayback({moves,index:0,expected:origin,running:true});}} onApply={moves=>{setPlayback(null);rawDispatch({type:"playback",state:applyMoves(comparisonState??h.state,moves)});}}/>}
 {reduction&&<section><h3>4×4 reduction progress</h3><p>Correct center stickers: {reduction.correctCenters} / 24</p><p>Paired edges: {reduction.pairedEdges} / 12</p><p>{reduction.ready?"Reduced to virtual 3×3":"Center grouping and edge pairing required"}</p>{parity&&<p>OLL parity: {parity.oll?"Detected":"Clear"} · PLL parity: {parity.pll?"Detected":"Clear"} · {parity.legal?"Legal 3×3 state":"Correction required"}</p>}</section>}
 <p>Keyboard: R L U D F B · Shift for inverse · Alt for 180° · Ctrl+Z/Y · M for full screen. Drag to orbit the camera.</p>{error&&<p role="alert">{error}</p>}</div></div>;
}
function App(){
 const [section,setSection]=useState("solver");
 const [id,setId]=useState<string>("cube3");
 const [quality,setQuality]=useState("Medium");
 const puzzle=puzzles.find(p=>p.id===id)!;
 function changeSection(s:string){setSection(s);setId(s==="solver"?"cube3":"cube4");}
 return <main><header><h1>CubeMind</h1><span>Twisty puzzle algorithm lab</span></header><nav><button onClick={()=>changeSection("solver")} aria-pressed={section==="solver"}>Cube Solver</button><button onClick={()=>changeSection("advanced")} aria-pressed={section==="advanced"}>Advanced Cube</button></nav><div className="workspace"><section><label>Puzzle <select aria-label="Puzzle" value={id} onChange={e=>setId(e.target.value)}>{puzzles.filter(p=>p.section===section).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>{id==="pyraminx"?<Pyraminx/>:puzzle.size>0?<Workspace key={id} size={puzzle.size} quality={quality} mirror={id==="mirror"}/>:<p>Geometry implementation pending.</p>}<label>Graphics quality <select value={quality} onChange={e=>setQuality(e.target.value)}>{["Low","Medium","High"].map(q=><option key={q}>{q}</option>)}</select></label></section><aside className="algorithm-summary"><h2>{puzzle.name}</h2><h3>Available algorithms</h3>{algorithms(id).map(a=><div className="algorithm" key={a}>{a}<small>{id==="cube4"?"Bounded":"Available"}</small></div>)}<p>State-driven cube preview. Bounded BFS, DFS, A* and IDA* for 2×2, 3×3 and Mirror Cube. Kociemba-style two-phase solving is available for 3×3 and Mirror Cube; deeper scrambles may exceed limits.</p></aside></div></main>;
}
createRoot(document.getElementById("root")!).render(<App/>);

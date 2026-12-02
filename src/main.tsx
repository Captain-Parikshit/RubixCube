import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {Canvas} from "@react-three/fiber";
import {OrbitControls} from "@react-three/drei";
import {puzzles,algorithms} from "./puzzles/registry";
import "./style.css";
function Cube({size}:{size:number}) {
 const pieces=[];
 for(let x=0;x<size;x++)for(let y=0;y<size;y++)for(let z=0;z<size;z++){
 if(x!==0&&x!==size-1&&y!==0&&y!==size-1&&z!==0&&z!==size-1)continue;
 const colors=[x===size-1?"#d22":"#171717",x===0?"#f80":"#171717",y===size-1?"#fff":"#171717",y===0?"#ed0":"#171717",z===size-1?"#0b5":"#171717",z===0?"#26f":"#171717"];
 pieces.push(<mesh key={x+","+y+","+z} position={[(x-(size-1)/2)*1.02,(y-(size-1)/2)*1.02,(z-(size-1)/2)*1.02]}><boxGeometry args={[.96,.96,.96]}/>{colors.map((color,i)=><meshStandardMaterial key={i} attach={"material-"+i} color={color}/>)}</mesh>);
 }
 return <group scale={3/size}>{pieces}</group>;
}
function App(){
 const [section,setSection]=useState("solver");
 const [id,setId]=useState<string>("cube3");
 const [quality,setQuality]=useState("Medium");
 const puzzle=puzzles.find(p=>p.id===id)!;
 function changeSection(s:string){setSection(s);setId(s==="solver"?"cube3":"cube4");}
 return <main><header><h1>CubeMind</h1><span>Twisty puzzle algorithm lab</span></header><nav><button onClick={()=>changeSection("solver")} aria-pressed={section==="solver"}>Cube Solver</button><button onClick={()=>changeSection("advanced")} aria-pressed={section==="advanced"}>Advanced Cube</button></nav><div className="workspace"><section><label>Puzzle <select value={id} onChange={e=>setId(e.target.value)}>{puzzles.filter(p=>p.section===section).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><div className="viewport">{puzzle.size>0?<Canvas camera={{position:[6,5,7],fov:45}} dpr={quality==="Low"?1:quality==="High"?[1,2]:[1,1.5]}><ambientLight intensity={1.5}/><directionalLight position={[5,8,6]} intensity={2}/><Cube size={puzzle.size}/><OrbitControls enablePan={false}/></Canvas>:<p>Geometry implementation pending.</p>}</div><label>Graphics quality <select value={quality} onChange={e=>setQuality(e.target.value)}>{["Low","Medium","High"].map(q=><option key={q}>{q}</option>)}</select></label></section><aside><h2>{puzzle.name}</h2><h3>Planned algorithms</h3>{algorithms(id).map(a=><div className="algorithm" key={a}>{a}<small>Pending</small></div>)}<p>Phase 1: solved-state geometry preview. Scrambling and solving are not enabled yet.</p></aside></div></main>;
}
createRoot(document.getElementById("root")!).render(<App/>);

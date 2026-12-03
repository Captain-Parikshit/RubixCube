import {useEffect,useRef} from "react";
import * as THREE from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {solvedPyraminx,edges} from "./puzzles/pyraminx.mjs";
type State=ReturnType<typeof solvedPyraminx>;
const colors=[0xe6ce26,0xd94343,0x30a65c,0x287bd1];
const vertices=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(p=>new THREE.Vector3(...p as [number,number,number]));
export default function PyraminxView({state}:{state:State}){
 const host=useRef<HTMLDivElement>(null);
 const sceneRef=useRef<THREE.Group|null>(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(360,300);el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,360/300,.1,100);
  camera.position.set(4,3,5);
  const group=new THREE.Group();scene.add(group);sceneRef.current=group;
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;
  let frame=0;function draw(){controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(draw);}draw();
  return()=>{cancelAnimationFrame(frame);controls.dispose();group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});renderer.dispose();renderer.domElement.remove();sceneRef.current=null;};
 },[]);
 useEffect(()=>{
  const current=sceneRef.current;if(!current)return;
  const group:THREE.Group=current;
  for(const child of [...group.children]){group.remove(child);if(child instanceof THREE.Mesh){child.geometry.dispose();(child.material as THREE.Material).dispose();}}
  function tile(points:THREE.Vector3[],color:number){
   const mid=points.reduce((a,p)=>a.add(p),new THREE.Vector3()).multiplyScalar(1/3);
   const pos=points.flatMap(p=>p.clone().lerp(mid,.035).toArray());
   const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geometry.computeVertexNormals();
   group.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide})));
  }
  for(let face=0;face<4;face++){
   const ids=[0,1,2,3].filter(v=>v!==face),[a,b,c]=ids.map(v=>vertices[v]);
   const p=(i:number,j:number)=>a.clone().multiplyScalar(1-(i+j)/3).addScaledVector(b,i/3).addScaledVector(c,j/3);
   for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
    const corner=i===0&&j===0?0:i===2?1:j===2?2:-1;
    let color=colors[face];
    if(corner>=0){const v=ids[corner],others=[0,1,2,3].filter(k=>k!==v);color=colors[others[(others.indexOf(face)+state.tips[v])%3]];}
    else {const pair=j===0?[ids[0],ids[1]]:i===0?[ids[0],ids[2]]:[ids[1],ids[2]];const e=edges.findIndex(x=>x.includes(pair[0])&&x.includes(pair[1]));const piece=state.edges[e];const ordered=edges[e];const home=[0,1,2,3].filter(v=>!ordered.includes(v));const complement=[0,1,2,3].filter(v=>!piece.includes(v));if(piece[0]>piece[1])complement.reverse();color=colors[complement[home.indexOf(face)]??face];}
    tile([p(i,j),p(i+1,j),p(i,j+1)],color);
    if(i+j<2){const v=ids[i===1?1:j===1?2:0],others=[0,1,2,3].filter(k=>k!==v);tile([p(i+1,j),p(i+1,j+1),p(i,j+1)],colors[others[(others.indexOf(face)+state.axes[v])%3]]);}
   }
  }
 },[state]);
 return <div ref={host} aria-label="Interactive 3D Pyraminx" style={{maxWidth:"100%",overflow:"hidden"}}/>;
}

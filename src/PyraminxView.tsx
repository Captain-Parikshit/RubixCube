import {vertexSticker,edgeSticker} from "./puzzles/pyraminxColors.mjs";
import {useEffect,useRef} from "react";
import * as THREE from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {solvedPyraminx,edges} from "./puzzles/pyraminx.mjs";
type State=ReturnType<typeof solvedPyraminx>;
const colors=[0xe6ce26,0xd94343,0x30a65c,0x287bd1];
const vertices=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(p=>new THREE.Vector3(...p as [number,number,number]));
export default function PyraminxView({state,animation}:{state:State;animation?:{move:string;duration:number}}){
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
  const resize=()=>{const width=Math.max(1,Math.min(360,el.clientWidth));renderer.setSize(width,300);camera.aspect=width/300;camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(el);resize();
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;
  let frame=0;function draw(){controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(draw);}draw();
  return()=>{observer.disconnect();cancelAnimationFrame(frame);controls.dispose();group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});renderer.dispose();renderer.domElement.remove();sceneRef.current=null;};
 },[]);
 useEffect(()=>{
  const current=sceneRef.current;if(!current)return;
  const group:THREE.Group=current;
 const moving:THREE.Mesh[]=[];
 const vertex=animation?"ULRB".indexOf(animation.move[0].toUpperCase()):-1;
 const axis=vertex>=0?vertices[vertex].clone().normalize():new THREE.Vector3(0,1,0);
  for(const child of [...group.children]){group.remove(child);if(child instanceof THREE.Mesh){child.geometry.dispose();(child.material as THREE.Material).dispose();}}
  function tile(points:THREE.Vector3[],color:number){
   const mid=points.reduce((a,p)=>a.add(p),new THREE.Vector3()).multiplyScalar(1/3);
   const pos=points.flatMap(p=>p.clone().lerp(mid,.035).toArray());
   const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geometry.computeVertexNormals();
   const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));group.add(mesh);
   if(vertex>=0&&mid.dot(vertices[vertex])>(animation!.move[0]===animation!.move[0].toLowerCase()?1.5:0.2))moving.push(mesh);
  }
  for(let face=0;face<4;face++){
   const ids=[0,1,2,3].filter(v=>v!==face),[a,b,c]=ids.map(v=>vertices[v]);
   const p=(i:number,j:number)=>a.clone().multiplyScalar(1-(i+j)/3).addScaledVector(b,i/3).addScaledVector(c,j/3);
   for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
    const corner=i===0&&j===0?0:i===2?1:j===2?2:-1;
    let color=colors[face];
    if(corner>=0){const v=ids[corner];color=colors[vertexSticker(v,face,state.tips[v])];}
    else {const pair=j===0?[ids[0],ids[1]]:i===0?[ids[0],ids[2]]:[ids[1],ids[2]];const e=edges.findIndex(x=>x.includes(pair[0])&&x.includes(pair[1]));color=colors[edgeSticker(state,e,face)];}
    tile([p(i,j),p(i+1,j),p(i,j+1)],color);
    if(i+j<2){const v=ids[i===1?1:j===1?2:0];tile([p(i+1,j),p(i+1,j+1),p(i,j+1)],colors[vertexSticker(v,face,state.axes[v])]);}
   }
  }
 if(!animation||vertex<0)return;
 const others=[0,1,2,3].filter(k=>k!==vertex);if(vertex%2)others.reverse();
 const sign=Math.sign(axis.dot(vertices[others[0]].clone().cross(vertices[others[1]])))*(animation.move.endsWith("'")?-1:1);
 const start=performance.now();let frame=0;
 function animate(now:number){const t=Math.min(1,(now-start)/animation!.duration);for(const mesh of moving)mesh.quaternion.setFromAxisAngle(axis,sign*2*Math.PI/3*t*t*(3-2*t));if(t<1)frame=requestAnimationFrame(animate);}
 frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame);
 },[state,animation]);
 return <div ref={host} aria-label="Interactive 3D Pyraminx" style={{maxWidth:"100%",overflow:"hidden"}}/>;
}

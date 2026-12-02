import {faces} from "./cube.mjs";
export function turnGeometry(size,move){
 const m=/^([RLUDFB])(w?)(2|')?$/.exec(move);
 if(!m)throw Error("Invalid turn");
 const face=faces.indexOf(m[1]),axis=Math.floor(face/2),sign=face%2?-1:1,width=m[2]?2:1;
 if(width>=size)throw Error("Invalid turn width");
 return {axis,sign,width,size,angle:-sign*Math.PI/2*(m[3]==="2"?2:m[3]==="'"?-1:1)};
}
export function inLayer(g,p){return g.sign>0?p[g.axis]>=g.size-g.width:p[g.axis]<g.width;}

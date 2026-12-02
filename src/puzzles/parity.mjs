// Validate cubie identities and orientation in the fixed 3x3 color frame.
export function analyzeParity(state){
 if(state.size!==3)throw Error("Parity requires a virtual 3x3");
 const groups=new Map();
 for(const s of state.stickers){
  const k=s.p.join(",");
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(s);
 }
 const positions=[[],[]],pieces=[[],[]];let twist=0,flip=0;
 for(let x=0;x<3;x++)for(let y=0;y<3;y++)for(let z=0;z<3;z++){
  const p=[x,y,z],boundary=p.filter(v=>v!==1).length;
  if(boundary<2)continue;
  const g=boundary-2,ss=groups.get(p.join(","));
  if(!ss||ss.length!==boundary)throw Error("Invalid cubie");
  const home=[1,1,1];
  for(const s of ss){
   const a=Math.floor(s.color/2);
   if(!Number.isInteger(s.color)||s.color<0||s.color>5||home[a]!==1)throw Error("Invalid cubie colors");
   home[a]=s.color%2?0:2;
  }
  positions[g].push(p.join(","));pieces[g].push(home.join(","));
  const ud=ss.find(s=>Math.floor(s.color/2)===1);
  if(g===1){
   if(!ud)throw Error("Invalid corner");
   const axes=((x===2)^(y===2)^(z===2))?[1,0,2]:[1,2,0];
   twist+=axes.findIndex(a=>ud.n[a]!==0);
  }else{
   const ref=ud??ss.find(s=>Math.floor(s.color/2)===2);
   if(!ref)throw Error("Invalid edge");
   flip+=Number(ref.n[y!==1?1:2]===0);
  }
 }
 const parity=pieces.map((ps,g)=>{
  const perm=ps.map(p=>positions[g].indexOf(p));
  if(perm.includes(-1)||new Set(perm).size!==perm.length)throw Error("Invalid cubie permutation");
  let n=0;for(let i=0;i<perm.length;i++)for(let j=i+1;j<perm.length;j++)n+=Number(perm[i]>perm[j]);
  return n%2;
 });
 const oll=flip%2!==0,pll=parity[0]!==parity[1],cornerTwist=twist%3!==0;
 return {oll,pll,cornerTwist,legal:!oll&&!pll&&!cornerTwist};
}

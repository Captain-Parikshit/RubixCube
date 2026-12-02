export function benchmarkOptions(size,{depth=12,nodes=20000,ms=3000}={}){
 return ["bfs","dfs","iddfs","bidirectional","astar","idastar",...(size===3?["twophase"]:[])].map(algorithm=>({algorithm,depth,nodes,ms}));
}
export function benchmarkRow(algorithm,result,wallMs){
 return {algorithm,status:result.status,visited:result.visited??null,expanded:result.expanded??null,ms:result.ms??null,wallMs,length:result.status==="solved"?result.moves.length:null};
}

export function benchmarkCsv(rows){
 const keys=["algorithm","status","length","visited","expanded","ms","wallMs"];
 return [keys.join(","),...rows.map(row=>keys.map(k=>row[k]??"").join(","))].join("\n")+"\n";
}

export function benchmarkOptions(size){
 return ["bfs","dfs","iddfs","bidirectional","astar","idastar",...(size===3?["twophase"]:[])].map(algorithm=>({algorithm,depth:12,nodes:20000,ms:3000}));
}
export function benchmarkRow(algorithm,result,wallMs){
 return {algorithm,status:result.status,visited:result.visited??null,expanded:result.expanded??null,ms:result.ms??null,wallMs,length:result.status==="solved"?result.moves.length:null};
}

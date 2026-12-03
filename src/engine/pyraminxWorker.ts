import {solvePyraminx,solvePyraminxBidirectional} from "../puzzles/pyraminxSolver.mjs";
self.onmessage=e=>{try{const {state,algorithm}=e.data;self.postMessage((algorithm==="bfs"?solvePyraminx:solvePyraminxBidirectional)(state));}catch(error){self.postMessage({status:"error",message:String(error)});}};
export {};

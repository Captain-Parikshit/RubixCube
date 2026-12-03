import {parseFacelets4,type LayerTurn} from "../vendor/tpr/core/index";
import {faceletAt,type Vec3} from "../vendor/tpr/core/geometry";
import {buildReductionTables} from "../vendor/tpr/solver/four/tables";
import {buildEdgePairing} from "../vendor/tpr/solver/four/edge-pairing";
import {createReductionSolver} from "../vendor/tpr/solver/four/reduction";
import {buildTwoPhaseTables} from "../vendor/tpr/solver/tables";
import {createTwoPhaseSolver} from "../vendor/tpr/solver/two-phase";
import {faces,applyMoves,isSolved,solved} from "../puzzles/cube.mjs";
type State=ReturnType<typeof solved>;
export function toFacelets4(state:State){const out=Array<string>(96);for(const s of state.stickers){const position=s.p.map((v:number)=>2*v-3) as unknown as Vec3;out[faceletAt(4,{position,normal:s.n as unknown as Vec3})]=faces[s.color];}return out.join("");}
export function convertTurns(turns:readonly LayerTurn[]){const out:string[]=[];const opposite:Record<string,string>={R:"L",L:"R",U:"D",D:"U",F:"B",B:"F"};const emit=(face:string,wide:boolean,t:number)=>out.push(face+(wide?"w":"")+(t===2?"2":t===3?"'":""));for(const m of turns){if(m.from===1&&m.to<=2){emit(m.face,m.to===2,m.turns);continue;}if(m.to===4&&m.from>=3){emit(opposite[m.face],m.from===3,4-m.turns);continue;}for(let l=m.from;l<=m.to;l++){const f=l<=2?m.face:opposite[m.face],t=l<=2?m.turns:4-m.turns;if(l===1||l===4)emit(f,false,t);else{emit(f,true,t);emit(f,false,4-t);}}}return out;}
// TPR accepts any solved orientation; CubeMind requires its original colour orientation.
export function alignSolved4(state:State):string[]|null{
 const queue:{state:State;moves:string[]}[]=[{state,moves:[]}];const seen=new Set<string>();
 for(let i=0;i<queue.length;i++){const item=queue[i];const key=toFacelets4(item.state);if(seen.has(key))continue;seen.add(key);if(isSolved(item.state))return item.moves;if(seen.size>=24)break;
 for(const rotation of [["Rw","Lw'"],["Uw","Dw'"],["Fw","Bw'"]])queue.push({state:applyMoves(item.state,rotation),moves:[...item.moves,...rotation]});}
 return null;
}
let solver:ReturnType<typeof createReductionSolver>|undefined;
export function solveTpr4(state:State,options:{ms?:number}){const start=performance.now();if(isSolved(state))return {status:"solved",moves:[],ms:0};const parsed=parseFacelets4(toFacelets4(state));if(!parsed.ok)return {status:"error",message:"Invalid 4×4 state"};solver??=createReductionSolver(buildReductionTables(),buildEdgePairing(),createTwoPhaseSolver(buildTwoPhaseTables()));const deadline=performance.now()+(options.ms??15000);const result=solver(parsed.value,{finishTimeMs:500,shouldStop:()=>performance.now()>deadline});if(!result.moves)return {status:"limit",message:"TPR search did not finish",ms:performance.now()-start};const moves=convertTurns(result.moves);const alignment=alignSolved4(applyMoves(state,moves));if(alignment===null)return {status:"error",message:"TPR solution failed independent sticker verification"};moves.push(...alignment);return {status:"solved",moves,ms:performance.now()-start,message:"TPR verified; phases "+result.phases.join(" / ")};}

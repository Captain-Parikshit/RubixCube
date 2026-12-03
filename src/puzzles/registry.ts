export const puzzles = [
{id:"cube2",name:"2×2 Pocket Cube",size:2,section:"solver"},
{id:"cube3",name:"3×3 Rubik's Cube",size:3,section:"solver"},
{id:"pyraminx",name:"Pyraminx",size:0,section:"solver"},
{id:"mirror",name:"Mirror Cube",size:3,section:"solver"},
{id:"cube4",name:"4×4 Rubik's Revenge",size:4,section:"advanced"},
] as const;
export function algorithms(id:string): string[] {
 if(id==="pyraminx") return ["BFS","Bidirectional BFS"];
 if(id==="cube4") return ["Reduction"];
 return ["BFS","DFS","IDDFS","Bidirectional BFS","A*","IDA*",...(id==="cube3"||id==="mirror"?["Two-phase (experimental)"]:[])];
}

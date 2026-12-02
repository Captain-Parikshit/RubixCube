export const puzzles = [
{id:"cube2",name:"2×2 Pocket Cube",size:2,section:"solver"},
{id:"cube3",name:"3×3 Rubik's Cube",size:3,section:"solver"},
{id:"pyraminx",name:"Pyraminx",size:0,section:"solver"},
{id:"skewb",name:"Skewb",size:0,section:"solver"},
{id:"mirror",name:"Mirror Cube",size:0,section:"solver"},
{id:"cube4",name:"4×4 Rubik's Revenge",size:4,section:"advanced"},
{id:"cube5",name:"5×5 Professor's Cube",size:5,section:"advanced"}
] as const;
export function algorithms(id:string): string[] {
 if(id==="cube4" || id==="cube5") return ["Reduction"];
 return ["BFS","DFS","A*","IDA*",id==="cube3"||id==="mirror"?"Kociemba":"Bidirectional BFS"];
}

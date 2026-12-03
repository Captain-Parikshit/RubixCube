import {test,expect} from "@playwright/test";
const status=page=>page.getByRole("status").filter({hasText:/^(Solved|Scrambled) ·/});
test("solve all retains scramble and selected solution plays",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByLabel("Comparison depth",{exact:true}).fill("1");
 await page.getByRole("button",{name:"Solve Cube",exact:true}).click();
 await expect(page.locator(".benchmark tbody tr")).toHaveCount(5,{timeout:25000});
 await expect(page.getByRole("button",{name:"Stop search",exact:true})).toBeDisabled();
 await expect(status(page)).toContainText("Scrambled");
 await expect(page.locator(".benchmark tbody tr").filter({has:page.getByRole("cell",{name:"BFS",exact:true})}).locator("td[data-status]")).toHaveText("solved");
 await page.locator(".algorithm-card").filter({hasText:"BFS"}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Play solution",exact:true}).click();
 await expect(status(page)).toContainText("Solved");
 await page.getByRole("button",{name:"Previous move",exact:true}).click();
 await expect(status(page)).toContainText("Scrambled");
 await expect(page.getByRole("button",{name:"Previous move",exact:true})).toBeDisabled();
 await page.getByRole("button",{name:"Next move",exact:true}).click();
 await expect(status(page)).toContainText("Solved");
 await page.getByRole("button",{name:"Undo",exact:true}).click();
 await expect(status(page)).toContainText("Scrambled");
});
test("comparison exports and invalidates on changes",async({page})=>{
 await page.goto("./");
 await page.getByLabel("Comparison depth",{exact:true}).fill("1");
 await page.getByRole("button",{name:"Solve Cube",exact:true}).click();
 await expect(page.locator(".benchmark tbody tr")).toHaveCount(5,{timeout:25000});
 await expect(page.getByRole("button",{name:"Stop search",exact:true})).toBeDisabled();
 await expect(page.getByText("5 / 5 solved",{exact:true})).toBeVisible();
 const download=page.waitForEvent("download");
 await page.getByRole("button",{name:"Export benchmark CSV"}).click();
 expect((await download).suggestedFilename()).toBe("cubemind-benchmark.csv");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await expect(page.getByRole("button",{name:"Export benchmark CSV"})).toHaveCount(0);
});
test("reduced 4x4 solves through WASM",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"Advanced Cube",exact:true}).click();
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByRole("button",{name:"Solve reduced 4×4",exact:true}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible({timeout:60000});
 await page.getByRole("button",{name:"Apply solution",exact:true}).click();
 await expect(status(page)).toContainText("Solved");
});

test("4x4 center search applies verified center sequence",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"Advanced Cube",exact:true}).click();
 await page.getByRole("checkbox",{name:"Wide turns"}).check();
 await page.getByRole("button",{name:"Rw",exact:true}).click();
 await expect(page.getByRole("button",{name:"Solve reduced 4×4",exact:true})).toBeDisabled();
 await page.getByRole("button",{name:"Solve centers (depth ≤ 8)",exact:true}).click();
 await expect(page.getByText(/Verified center solution/)).toBeVisible({timeout:30000});
 await page.getByRole("button",{name:"Apply solution",exact:true}).click();
 await expect(page.getByText("Correct center stickers: 24 / 24",{exact:true})).toBeVisible();
});

test("4x4 edge pairing restores reduction",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"Advanced Cube",exact:true}).click();
 await page.getByRole("checkbox",{name:"Wide turns"}).check();
 await page.getByRole("button",{name:"Rw",exact:true}).click();
 await page.getByRole("button",{name:"Pair edges (depth ≤ 8)",exact:true}).click();
 await expect(page.getByText(/Verified edge pairing/)).toBeVisible({timeout:30000});
 await page.getByRole("button",{name:"Apply solution",exact:true}).click();
 await expect(page.getByText("Correct center stickers: 24 / 24",{exact:true})).toBeVisible();
 await expect(page.getByText("Paired edges: 12 / 12",{exact:true})).toBeVisible();
});

test("one-click 4x4 solves a shallow wide scramble",async({page})=>{
 test.setTimeout(90000);
 await page.goto("./");
 await page.getByRole("button",{name:"Advanced Cube",exact:true}).click();
 await page.getByRole("checkbox",{name:"Wide turns"}).check();
 await page.getByRole("button",{name:"Rw",exact:true}).click();
 await page.getByRole("button",{name:"Solve full 4×4",exact:true}).click();
 await expect(page.getByText(/Verified solution TPR verified/)).toBeVisible({timeout:60000});
 await page.getByRole("button",{name:"Apply solution",exact:true}).click();
 await expect(page.getByText("Correct center stickers: 24 / 24",{exact:true})).toBeVisible();
 await expect(page.getByText("Paired edges: 12 / 12",{exact:true})).toBeVisible();
});
test("excluded puzzles are absent from selectors",async({page})=>{
 await page.goto("./");
 await expect(page.getByRole("option",{name:"Skewb",exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"Advanced Cube",exact:true}).click();
 await expect(page.getByRole("option",{name:/5×5/})).toHaveCount(0);
});

test("Pyraminx workspace solves a main turn and tip",async({page})=>{
 await page.goto("./");
 await page.getByLabel("Puzzle",{exact:true}).selectOption("pyraminx");
 await page.getByRole("button",{name:"U",exact:true}).click();
 await page.getByRole("button",{name:"l",exact:true}).click();
 await expect(page.getByText("Pyraminx scrambled",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Solve Pyraminx",exact:true}).click();
 await expect(page.getByText("Verified Pyraminx solution",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Apply solution",exact:true}).click();
 await expect(page.getByText("Pyraminx solved",{exact:true})).toBeVisible();
});

test("Pyraminx solution playback reaches solved state",async({page})=>{
 await page.goto("./");
 await page.getByLabel("Puzzle",{exact:true}).selectOption("pyraminx");
 await page.getByRole("button",{name:"U",exact:true}).click();
 await page.getByRole("button",{name:"Solve Pyraminx",exact:true}).click();
 await expect(page.getByText("Verified Pyraminx solution",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Play solution",exact:true}).click();
 await expect(page.getByText("Pyraminx solved",{exact:true})).toBeVisible();
});

test("Pyraminx worker honors configured depth",async({page})=>{
 await page.goto("./");
 await page.getByLabel("Puzzle",{exact:true}).selectOption("pyraminx");
 await page.getByRole("button",{name:"U",exact:true}).click();
 await page.getByLabel("Maximum depth",{exact:true}).fill("0");
 await page.getByRole("button",{name:"Solve Pyraminx",exact:true}).click();
 await expect(page.getByText("depth_limit",{exact:true})).toBeVisible();
});

test("Mirror Cube uses shared solver and restores solved state",async({page})=>{
 await page.goto("./");
 await page.getByLabel("Puzzle",{exact:true}).selectOption("mirror");
 await expect(page.getByLabel("Mirror Cube preview",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByLabel("Comparison depth",{exact:true}).fill("1");
 await page.getByRole("button",{name:"Solve Cube",exact:true}).click();
 await expect(page.locator(".benchmark tbody tr")).toHaveCount(5,{timeout:25000});
 await expect(page.getByRole("button",{name:"Stop search",exact:true})).toBeDisabled();
 await page.locator(".algorithm-card").filter({hasText:"BFS"}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible({timeout:20000});
 await page.getByRole("button",{name:"Apply solution",exact:true}).click();
 await expect(status(page)).toContainText("Solved");
});

test("mobile puzzle workspaces fit the viewport",async({page})=>{
 await page.setViewportSize({width:375,height:812});
 await page.goto("./");
 for(const puzzle of ["cube3","cube2","mirror","pyraminx"]){
  await page.getByLabel("Puzzle",{exact:true}).selectOption(puzzle);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
 }
 await page.getByRole("button",{name:"Advanced Cube",exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("desktop puzzle and solver are side by side",async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto("./");
 const puzzle=await page.locator(".puzzle-panel").boundingBox();
 const solver=await page.locator(".analysis-panel").boundingBox();
 expect(puzzle).not.toBeNull();expect(solver).not.toBeNull();
 expect(solver.x).toBeGreaterThanOrEqual(puzzle.x+puzzle.width);
 expect(Math.abs(solver.y-puzzle.y)).toBeLessThan(5);
});

test("cube algorithm cards match requested set",async({page})=>{
 await page.goto("./");
 for(const id of ["cube3","mirror","cube2"]){
  await page.getByLabel("Puzzle",{exact:true}).selectOption(id);
  await expect(page.locator(".algorithm-card strong")).toHaveText(["DFS","BFS","A*","IDA*",...(id==="cube2"?[]:["Kociemba"])]);
 }
});
test("TPR solves a deterministic mixed 4x4 scramble",async({page})=>{
 test.setTimeout(120000);
 await page.goto("./");
 await page.getByRole("button",{name:"Advanced Cube",exact:true}).click();
 await page.getByRole("checkbox",{name:"Wide turns"}).check();
 for(const move of ["Rw","Uw","Fw","Lw","Dw","Bw","Rw","Fw","Uw","Lw"])await page.getByRole("button",{name:move,exact:true}).click();
 await page.getByLabel("Time limit (ms)",{exact:true}).fill("30000");
 await page.getByRole("button",{name:"Solve full 4×4",exact:true}).click();
 await expect(page.getByRole("button",{name:"Cancel",exact:true})).toBeDisabled({timeout:90000});
 console.log("TPR status: "+await page.locator(".solver-controls").innerText());
 await expect(page.getByText(/Verified solution TPR verified/)).toBeVisible();
 await page.getByRole("button",{name:"Apply solution",exact:true}).click();
 await expect(status(page)).toContainText("Solved");
});

for(const length of [20,40,60])test("TPR verifies "+length+" seeded scramble moves",async({page})=>{
 test.setTimeout(150000);
 await page.goto("./");
 await page.getByRole("button",{name:"Advanced Cube",exact:true}).click();
 await page.getByRole("checkbox",{name:"Wide turns"}).check();
 let seed=123456+length;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 let previous="";
 for(let i=0;i<length;i++){
  const faces=["R","L","U","D","F","B"].filter(f=>f!==previous);
  const face=faces[Math.floor(random()*faces.length)];previous=face;
  const move=face+"w"+["","'","2"][Math.floor(random()*3)];
  await page.getByRole("button",{name:move,exact:true}).click();
 }
 await page.getByLabel("Time limit (ms)",{exact:true}).fill("30000");
 const start=Date.now();
 await page.getByRole("button",{name:"Solve full 4×4",exact:true}).click();
 await expect(page.getByRole("button",{name:"Cancel",exact:true})).toBeDisabled({timeout:90000});
 console.log("TPR status: "+await page.locator(".solver-controls").innerText());
 await expect(page.getByText(/Verified solution TPR verified/)).toBeVisible();
 console.log("TPR "+length+" moves wall ms: "+(Date.now()-start));
 await page.getByRole("button",{name:"Apply solution",exact:true}).click();
 await expect(status(page)).toContainText("Solved");
});

test("Pyraminx uses side-by-side desktop panels without state diagram",async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto("./");
 await page.getByLabel("Puzzle",{exact:true}).selectOption("pyraminx");
 await expect(page.getByRole("img",{name:"Pyraminx state diagram"})).toHaveCount(0);
 const puzzle=page.locator(".pyraminx-dashboard .puzzle-panel"),solver=page.locator(".pyraminx-dashboard .analysis-panel");
 await expect(puzzle).toBeVisible();await expect(solver).toBeVisible();
 const a=await puzzle.boundingBox(),b=await solver.boundingBox();
 expect(b.x).toBeGreaterThanOrEqual(a.x+a.width-1);
 await page.setViewportSize({width:390,height:844});
 const c=await puzzle.boundingBox(),d=await solver.boundingBox();
 expect(d.y).toBeGreaterThanOrEqual(c.y+c.height-1);
});

test("unlimited comparison can be stopped",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByRole("button",{name:"Solve Cube",exact:true}).click();
 await page.getByRole("button",{name:"Stop search",exact:true}).click();
 await expect(page.getByRole("button",{name:"Stop search",exact:true})).toBeDisabled();
 await expect(page.getByText("No time limit",{exact:true})).toBeVisible();
});

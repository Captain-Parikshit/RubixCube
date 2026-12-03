import {test,expect} from "@playwright/test";
const status=page=>page.getByRole("status").filter({hasText:/^(Solved|Scrambled) ·/});
test("scramble, solve, apply and undo",async({page})=>{
 await page.goto("./");
 await expect(status(page)).toHaveText("Solved · 0 actions");
 await page.getByRole("spinbutton",{name:"Scramble length"}).fill("1");
 await page.getByRole("button",{name:"Scramble",exact:true}).click();
 await expect(status(page)).toContainText("Scrambled");
 await page.getByRole("button",{name:"Solve current state"}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Apply solution"}).click();
 await expect(status(page)).toContainText("Solved");
 await expect(page.getByText("Verified solution",{exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"Undo",exact:true}).click();
 await expect(status(page)).toContainText("Scrambled");
});
test("bounded search and stale result invalidation",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByRole("spinbutton",{name:"Depth",exact:true}).fill("0");
 await page.getByRole("button",{name:"Solve current state"}).click();
 await expect(page.getByText("depth_limit",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Reset",exact:true}).click();
 await expect(page.getByText("depth_limit",{exact:true})).toHaveCount(0);
 await page.getByRole("combobox",{name:"Algorithm"}).selectOption("dfs");
 await page.getByRole("button",{name:"Solve current state"}).click();
 await expect(page.getByText("Already solved",{exact:true})).toBeVisible();
});
test("cancel an active worker and allow a new request",async({page})=>{
 await page.route("**/wasm/core.mjs",async route=>{await new Promise(r=>setTimeout(r,1000));await route.continue().catch(()=>{});});
 await page.goto("./");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByRole("button",{name:"Solve current state"}).click();
 await page.getByRole("button",{name:"Cancel",exact:true}).click();
 await expect(page.getByText("cancelled",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Solve current state"}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible();
});

test("solution playback completes and remains undoable",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByRole("button",{name:"U",exact:true}).click();
 await page.getByRole("button",{name:"Solve current state"}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Play solution",exact:true}).click();
 await expect(page.getByText(/Playback 2 \/ 2 · Complete/)).toBeVisible();
 await expect(status(page)).toContainText("Solved");
 await page.getByRole("button",{name:"Undo",exact:true}).click();
 await expect(status(page)).toContainText("Scrambled");
 await expect(page.getByText(/Playback 2 \/ 2/)).toHaveCount(0);
});

test("A* solves a two-move scramble",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByRole("button",{name:"U",exact:true}).click();
 await page.getByRole("combobox",{name:"Algorithm"}).selectOption("astar");
 await page.getByRole("button",{name:"Solve current state"}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Apply solution"}).click();
 await expect(status(page)).toContainText("Solved");
});

test("IDA* solves and applies a two-move scramble",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByRole("button",{name:"U",exact:true}).click();
 await page.getByRole("combobox",{name:"Algorithm"}).selectOption("idastar");
 await page.getByRole("button",{name:"Solve current state"}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible();
 await page.getByRole("button",{name:"Apply solution"}).click();
 await expect(status(page)).toContainText("Solved");
});

test("Kociemba two-phase solver applies a verified solution",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"R",exact:true}).click();
 await page.getByRole("button",{name:"U",exact:true}).click();
 await page.getByRole("combobox",{name:"Algorithm"}).selectOption("twophase");
 await page.getByRole("button",{name:"Solve current state"}).click();
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible({timeout:60000});
 await page.getByRole("button",{name:"Apply solution"}).click();
 await expect(status(page)).toContainText("Solved");
});

test("comparison completes, exports and resets on cube changes",async({page})=>{
 await page.goto("./");
 await page.getByRole("button",{name:"Compare algorithms",exact:true}).click();
 await expect(page.getByText("5 / 5 solved",{exact:true})).toBeVisible({timeout:60000});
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
 await expect(page.getByText("Verified solution",{exact:true})).toBeVisible({timeout:60000});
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
 await page.getByRole("button",{name:"Solve current state",exact:true}).click();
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

test("cube algorithm choices match requested set",async({page})=>{
 await page.goto("./");
 for(const id of ["cube3","mirror","cube2"]){
  await page.getByLabel("Puzzle",{exact:true}).selectOption(id);
  const options=page.getByRole("combobox",{name:"Algorithm",exact:true}).locator("option");
  await expect(options).toHaveText(["BFS","DFS","A* Search","IDA* Search",...(id==="cube2"?[]:["Kociemba two-phase"])]);
 }
});

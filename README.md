# RubixCube
# RubixCube

## Supported project scope

Development targets 2×2, 3×3, 4×4, Pyraminx and Mirror Cube. 5×5 and Skewb are excluded from the product roadmap and puzzle selector. Generic geometry support may remain for regression coverage. The 4×4 solver is experimental and bounded; CI publishes deterministic reduction benchmarks.

## CubeMind development branch

React, TypeScript and Three.js frontend with a C++ WebAssembly solver running in a browser worker. Pyraminx uses a separate JavaScript worker.

### Local development

Requires Node.js 22 and Emscripten 4.0.10 for compiling the solver.

```sh
npm install
bash scripts/build-wasm.sh
npm run dev
```

### Testing and production build

```sh
npm test
node tests/wasm.integration.mjs
npx playwright install chromium
npm run test:browser
npm run build -- --base /RubixCube/
CUBEMIND_PRODUCTION=1 npm run test:browser
```

CI builds the WebAssembly engine before packaging the production site. The cubemind-production artifact contains the static site including its WASM assets. The /RubixCube/ base is intended for GitHub Pages project hosting; use / for root-domain hosting. No public deployment is enabled by these checks.

The 4×4 solver is bounded and may fail on deep scrambles. Mirror geometry and Pyraminx animation are experimental.

### Optional public deployment

The manual Deploy CubeMind workflow is restricted to cubemind-foundation and requires the input DEPLOY. Before enabling it, verify that repository Pages is not hosting another project. GitHub requires workflow_dispatch workflows to exist on the default branch before manual dispatch is available; this branch does not modify the default branch or Pages settings. The production artifact can be downloaded and hosted separately without replacing an existing site.

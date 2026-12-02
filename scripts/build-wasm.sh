#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p public/wasm
em++ engine/src/core.cpp engine/src/solver.cpp -Iengine/include -std=c++17 -O2 --no-entry -s EXPORTED_RUNTIME_METHODS='["HEAPU8"]' -s MODULARIZE=1 -s EXPORT_ES6=1 -s ENVIRONMENT=web,worker,node -s ALLOW_MEMORY_GROWTH=1 -s EXPORTED_FUNCTIONS='["_cubemind_version","_cubemind_add","_solver_input","_solver_run","_solver_length","_solver_move","_solver_visited","_solver_expanded","_solver_ms"]' -o public/wasm/core.mjs

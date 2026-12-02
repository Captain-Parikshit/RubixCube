#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p public/wasm
em++ engine/src/core.cpp -Iengine/include -O2 --no-entry -s EXPORTED_FUNCTIONS='["_cubemind_version","_cubemind_add"]' -s STANDALONE_WASM=1 -o public/wasm/core.wasm

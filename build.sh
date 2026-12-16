#!/bin/sh
set -eu
cd "$(dirname "$0")"
temp="$(mktemp -d)"
trap 'rm -f "$temp/race.wasm"; rmdir "$temp"' EXIT
"${ZIG:-zig}" c++ -target wasm32-freestanding -O3 -nostdlib -fno-exceptions -fno-rtti \
  -Wl,--no-entry -Wl,--export=tuningBuffer -Wl,--export=courseBuffer -Wl,--export=itemBuffer -Wl,--export=rampBuffer -Wl,--export=reset -Wl,--export=step -Wl,--export=project \
  -Wl,--strip-all engine/*.cpp -o "$temp/race.wasm"
# Inline the module to keep the game double-clickable under file://.
{
  printf '%s\n' '// Generated from engine/*.cpp by build.sh.'
  printf 'const Engine = new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob("'
  base64 < "$temp/race.wasm" | tr -d '\n'
  printf '"),c=>c.charCodeAt(0)))).exports;\n'
} >engine/engine.js

// Compile wasm/assembly.wat → static/assembly.wasm using wabt's wat2wasm.
// Runs in `predev`/`prebuild` so the binary is always in sync with its source.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import wabtFactory from 'wabt';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'wasm/assembly.wat');
const out = resolve(root, 'static/assembly.wasm');

const wabt = await wabtFactory();
const wat = await readFile(src, 'utf8');
const mod = wabt.parseWat(src, wat, { simd: true, bulk_memory: true });
const { buffer } = mod.toBinary({ write_debug_names: false });
mod.destroy();

await mkdir(dirname(out), { recursive: true });
await writeFile(out, Buffer.from(buffer));
console.log(`wasm: ${wat.split('\n').length} lines wat → ${buffer.length} bytes → static/assembly.wasm`);

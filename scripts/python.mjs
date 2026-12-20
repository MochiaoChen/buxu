// Keep the runtime on the same origin as compute.js. No CDN is needed when students run code.
import { copyFile, mkdir } from 'node:fs/promises'
const src = new URL('../node_modules/pyodide/', import.meta.url)
const dst = new URL('../site/public/pyodide/', import.meta.url)
const files = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'pyodide-lock.json', 'python_stdlib.zip']
await mkdir(dst, { recursive: true })
await Promise.all(files.map((file) => copyFile(new URL(file, src), new URL(file, dst))))

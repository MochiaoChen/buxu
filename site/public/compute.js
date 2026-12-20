import { loadPyodide } from './pyodide/pyodide.mjs'
let py
try {
  py = await loadPyodide({ indexURL: new URL('pyodide/', self.location.href).href })
  py.runPython(await (await fetch('runner_core.py')).text())
  const run = py.globals.get('execute')
  self.onmessage = ({ data }) => {
    try {
      postMessage({ result: JSON.parse(run(JSON.stringify(data))) })
    } catch (e) {
      postMessage({ result: { error: String(e) } })
    }
  }
  postMessage({ ready: true })
} catch (e) {
  postMessage({ fatal: String(e) })
}

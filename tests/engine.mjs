// From study/ run: node tests/engine.mjs
// Uses an isolated, disposable headless Chrome/Chromium process and no npm
// packages. Set CHROME_PATH if your executable isn't in a standard location.
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, readdirSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  const shellCache = join(homedir(), 'Library/Caches/ms-playwright')
  const shells = !existsSync(shellCache)
    ? []
    : readdirSync(shellCache)
        .filter((entry) => entry.startsWith('chromium_headless_shell-'))
        .sort()
        .reverse()
        .map((entry) =>
          join(shellCache, entry, 'chrome-headless-shell-mac-' + process.arch, 'chrome-headless-shell'),
        )
  const options = [
    ...shells,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    join(process.env.ProgramFiles || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  ]
  const installed = options.find((path) => existsSync(path))
  if (!installed) throw new Error('未找到 Chrome 或 Chromium，请通过 CHROME_PATH 指定浏览器可执行文件。')
  return installed
}

const chrome = findChrome()
const base = '/study-test/'
const site = fileURLToPath(new URL('../site/', import.meta.url))
const types = {
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.py': 'text/plain',
  '.wasm': 'application/wasm',
  '.zip': 'application/zip',
}
const assets = new Map([
  ['engine-browser.mjs', fileURLToPath(new URL('engine-browser.mjs', import.meta.url))],
  ...['engine.js', 'guide.js', 'extraPractice.js', 'bank.json'].map((file) => [file, join(site, file)]),
  ...readdirSync(join(site, 'public'))
    .filter((name) => /^[a-z0-9_-]+\.(?:js|py)$/.test(name))
    .map((file) => [file, join(site, 'public', file)]),
  ...readdirSync(join(site, 'public/pyodide'))
    .filter((name) => !name.startsWith('.'))
    .map((file) => ['pyodide/' + file, join(site, 'public/pyodide', file)]),
])
let complete, fail
const completed = new Promise((resolve, reject) => {
  complete = resolve
  fail = reject
})
const server = createServer(async (req, res) => {
  try {
    if (!req.url.startsWith(base)) return res.writeHead(404).end()
    const path = req.url.slice(base.length)
    if (path === 'report' && req.method === 'POST') {
      let packet = ''
      req.setEncoding('utf8')
      for await (const chunk of req) packet += chunk
      const report = JSON.parse(packet)
      res.writeHead(204).end()
      if (report.log) console.log(report.log)
      if (report.error) fail(new Error(report.error))
      if (report.done) complete()
      return
    }
    if (path === '') {
      res.writeHead(200, { 'content-type': 'text/html;charset=utf-8' })
      res.end(`<!doctype html><meta charset="utf-8"><script type="module">
        import('./engine-browser.mjs').then(mod => mod.test()).catch(error =>
          fetch('report',{method:'POST',body:JSON.stringify({error:String(error)+'\\n'+error.stack})}))
      </script>`)
      return
    }
    if (!assets.has(path)) return res.writeHead(404).end()
    const file = await readFile(assets.get(path))
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' })
    res.end(file)
  } catch (error) {
    res.writeHead(500).end()
    fail(error)
  }
})

const profile = await mkdtemp(join(tmpdir(), 'cmp245-engine-'))
let browser,
  deadline,
  diagnostics = ''
try {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  browser = spawn(
    chrome,
    [
      '--headless',
      '--no-first-run',
      '--disable-background-networking',
      '--disable-extensions',
      '--disable-sync',
      '--disable-default-apps',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--user-data-dir=' + profile,
      'http://127.0.0.1:' + server.address().port + base,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  )
  browser.stderr.on('data', (chunk) => {
    diagnostics = (diagnostics + chunk).slice(-1400)
  })
  browser.once('error', fail)
  browser.once('exit', (code) => fail(new Error('Headless browser exited (' + code + ') ' + diagnostics)))
  deadline = setTimeout(() => fail(new Error('Engine test deadline exceeded. ' + diagnostics)), 120_000)
  await completed
  console.log('PASS engine regression')
} finally {
  clearTimeout(deadline)
  if (browser?.pid && browser.exitCode === null && browser.signalCode === null) {
    const closed = once(browser, 'exit')
    browser.kill('SIGTERM')
    const kill = setTimeout(() => browser.kill('SIGKILL'), 2000)
    await closed
    clearTimeout(kill)
  }
  server.closeAllConnections()
  server.close()
  await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 150 })
}

let worker, ready, pending
function boot() {
  if (ready) return ready
  const w = (worker = new Worker(new URL('compute.js', document.baseURI), { type: 'module' }))
  ready = new Promise((ok, bad) => {
    const timer = setTimeout(() => bad(Error('Python 加载超时')), 40000)
    w.onmessage = ({ data }) => {
      clearTimeout(timer)
      if (data.ready) ok()
      else if (data.fatal) bad(Error(data.fatal))
      else if (data.result) pending?.(data.result)
    }
    w.onerror = (e) => {
      clearTimeout(timer)
      bad(Error(e.message))
      pending?.({ infrastructure: true, error: '执行环境中断，请重试。' })
    }
  })
  return ready
}
function stop() {
  worker?.terminate()
  ready = null
  pending = null
}
export async function run(p, code, mode = 'all', custom = '', idx = 0) {
  if (pending) return { infrastructure: true, error: '请等待上次运行结束。' }
  try {
    await boot()
  } catch (e) {
    stop()
    return { error: '加载 Python 失败，请刷新页面。' + e.message }
  }
  if (pending) return { infrastructure: true, error: '正在运行，请稍候。' }
  return new Promise((resolve) => {
    const timer = setTimeout(
      () => {
        stop()
        resolve({ error: '运行超时，已停止。检查循环是否能结束、递归有没有出口。重新运行会自动恢复。' })
      },
      mode === 'trace' ? 6500 : 4200,
    )
    pending = (result) => {
      clearTimeout(timer)
      pending = null
      resolve(result)
    }
    worker.postMessage({
      code,
      mode,
      cases: p.caseJSON,
      ref: p.ref,
      n: p.n,
      cmp: p.n === 225 ? 'inplace' : p.n === 630 ? 'fibonacci' : p.cmp,
      custom,
      idx,
    })
  })
}
export function warmup() {
  boot().catch(stop)
}

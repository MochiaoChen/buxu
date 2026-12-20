import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  page.on('pageerror', console.error)
  await page.route('http://localhost/**', route => {
    const path = new URL(route.request().url()).pathname
    return route.fulfill({ path: resolve('dist', path === '/' ? 'index.html' : path.slice(1)) })
  })
  await page.goto('http://localhost/#p/115/answer')
  await page.locator('.source .py-keyword').first().waitFor()
  const editor = page.locator('.cm-content')
  await editor.fill('if True:\n    print("hello", 42) # test')
  for (const name of ['keyword', 'func', 'string', 'numeric', 'dim'])
    await editor.locator('.py-' + name).first().waitFor()
  const colors = await editor.locator('span').evaluateAll(nodes => nodes.map(n => getComputedStyle(n).color))
  assert.ok(new Set(colors).size >= 5)
  await page.keyboard.press('ControlOrMeta+a')
  assert.equal(await page.evaluate(() => getSelection().toString()), 'if True:\n    print("hello", 42) # test')
  await page.goto('http://localhost/#p/115/studio')
  await page.reload()
  await page.getByRole("button", { name: "跟着代码看" }).first().click()
  await page.locator('.source .highlight').first().waitFor()
  await page.locator('.source .py-keyword').first().waitFor()
} finally {
  await browser.close()
}

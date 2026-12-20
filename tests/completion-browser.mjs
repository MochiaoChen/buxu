import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror', console.error)
  await page.goto((process.env.SITE || 'http://127.0.0.1:4173/') + '#p/115/answer')
  const editor = page.locator('.cm-content')
  const options = page.locator('.cm-completionLabel')
  const key = page.keyboard
  await editor.click()
  async function type(text) {
    await key.press('ControlOrMeta+a')
    await key.insertText(text.slice(0, -1))
    await key.type(text.slice(-1))
  }
  await type('pri')
  await options.first().waitFor()
  assert.deepEqual(await options.allTextContents(), ['print'])
  await key.press('Enter')
  assert.deepEqual(await editor.locator('.cm-line').allTextContents(), ['pri', ''])
  await key.press('Tab')
  assert.equal(await editor.locator('.cm-line').last().textContent(), '    ')
  await type('student_name = 1\nstu')
  await options.first().waitFor()
  assert.deepEqual(await options.allTextContents(), ['student_name'])
  await key.press('Tab')
  assert.equal(await editor.locator('.cm-line').last().textContent(), 'student_name')
  await key.type('(')
  assert.equal(await editor.locator('.cm-line').last().textContent(), 'student_name()')
  await type('items.ap')
  await options.first().waitFor()
  assert.deepEqual(await options.allTextContents(), ['append'])
  await key.press('Escape')
  await options.first().waitFor({ state: 'hidden' })
  console.log('PASS Tab, Enter, indentation, brackets, names and methods', page.url())
} finally {
  await browser.close()
}

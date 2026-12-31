import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const URL = process.env.URL || 'http://localhost:8080/hadar-demo/'
const OUT = process.env.OUT || '/downloads/hadar-shots'
fs.mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: [
    '--no-sandbox',
    '--allow-file-access-from-files',
    '--disable-dev-shm-usage',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    '--autoplay-policy=no-user-gesture-required',
    '--font-render-hinting=none',
    '--lang=ar',
  ],
})

const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const problems = []
page.on('console', (message) => {
  if (message.type() === 'error') problems.push(`console: ${message.text()}`)
})
page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))

await page.goto(URL, { waitUntil: 'networkidle0' })
try {
  await page.evaluate(() => {
    localStorage.setItem('hadar-theme', 'dark')
    localStorage.setItem('hadar-lang', 'ar')
  })
} catch (error) {
  console.log('localStorage blocked:', error.message)
}
await page.reload({ waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 800))
const theme = await page.evaluate(() => document.documentElement.dataset.theme)
if (theme !== 'dark') {
  await page.click('[data-testid="theme-toggle"]')
  await new Promise((r) => setTimeout(r, 400))
}
console.log('theme now:', await page.evaluate(() => document.documentElement.dataset.theme))

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log('shot', name)
}

await shot('01-dark-idle')

await page.click('[data-testid="spin"]')
await new Promise((r) => setTimeout(r, 600))
await shot('02-dark-spinning')
await new Promise((r) => setTimeout(r, 3400))
await shot('03-dark-topic')

await page.click('[data-testid="mic"]')
await new Promise((r) => setTimeout(r, 2600))
await shot('04-dark-recording')
await page.click('[data-testid="mic"]')
await new Promise((r) => setTimeout(r, 1200))
await shot('05-dark-playback')

const hasPlayback = await page.$('[data-testid="playback"]')
console.log('playback present:', Boolean(hasPlayback))

// play back the recording for a moment to be sure the audio element works
await page.evaluate(() => {
  const audio = document.querySelector('audio')
  return audio ? { src: audio.src.slice(0, 24), readyState: audio.readyState } : null
}).then((info) => console.log('audio info:', JSON.stringify(info)))

await page.click('[data-testid="theme-toggle"]')
await new Promise((r) => setTimeout(r, 700))
await shot('06-light-playback')

await page.click('[data-testid="lang-en"]')
await new Promise((r) => setTimeout(r, 600))
await shot('07-light-en')

await page.click('[data-testid="lang-fr"]')
await new Promise((r) => setTimeout(r, 600))
await shot('08-light-fr')

await page.click('[data-testid="lang-ar"]')
await page.click('[data-testid="theme-toggle"]')
await new Promise((r) => setTimeout(r, 700))
await shot('09-dark-ar-playback')

// desktop check
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false })
await new Promise((r) => setTimeout(r, 500))
await shot('10-desktop-dark')
await page.click('[data-testid="theme-toggle"]')
await new Promise((r) => setTimeout(r, 500))
await shot('11-desktop-light')

// overflow check
const overflow = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  scrollHeight: document.documentElement.scrollHeight,
}))
console.log('overflow:', JSON.stringify(overflow))
console.log('problems:', JSON.stringify(problems))

await browser.close()

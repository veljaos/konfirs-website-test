import { chromium } from 'playwright';

const [, , spec] = process.argv;
const jobs = JSON.parse(spec);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--headless', '--no-sandbox'] });
for (const job of jobs) {
  const context = await browser.newContext({
    viewport: { width: job.width ?? 1440, height: job.height ?? 1000 },
    deviceScaleFactor: 2,
    reducedMotion: job.reduced ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  await page.goto(`http://${job.host ?? 'www.konfirs.localhost'}:3200${job.path}`, { waitUntil: 'networkidle' });
  if (job.wait) await page.waitForTimeout(job.wait);
  if (job.click) await page.click(job.click).catch(() => {});
  if (job.scroll) await page.evaluate((y) => window.scrollTo(0, y), job.scroll);
  if (job.selector) {
    const el = await page.$(job.selector);
    if (el) await el.screenshot({ path: job.out });
    else console.log('missing selector', job.selector, job.out);
  } else {
    await page.screenshot({ path: job.out, fullPage: Boolean(job.full) });
  }
  console.log('shot', job.out);
  await context.close();
}
await browser.close();

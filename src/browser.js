import puppeteer from 'puppeteer-core';

/**
 * Starts the browser. Nothing is downloaded: either PUPPETEER_EXECUTABLE_PATH points to an installed
 * Chrome/Chromium (local runs), or the Chromium bundled in @sparticuz/chromium is used (AWS Lambda).
 */
export async function launchBrowser(env = process.env) {
  if (env.PUPPETEER_EXECUTABLE_PATH) {
    return puppeteer.launch({
      executablePath: env.PUPPETEER_EXECUTABLE_PATH,
      headless: true,
    });
  }
  const { default: chromium } = await import('@sparticuz/chromium');
  return puppeteer.launch({
    args: puppeteer.defaultArgs({ args: chromium.args, headless: 'shell' }),
    executablePath: await chromium.executablePath(),
    headless: 'shell',
  });
}

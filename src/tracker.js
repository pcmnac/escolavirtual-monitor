export class TrackerError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TrackerError';
  }
}

export function parseStudentName(welcomeText) {
  const match = /Olá, (.+)!/.exec(welcomeText ?? '');
  if (!match)
    throw new TrackerError('could not find the student name on the dashboard');
  return match[1].trim();
}

export function parsePoints(pointsText) {
  const match = /(\d+)/.exec(pointsText ?? '');
  if (!match)
    throw new TrackerError('could not find the points on the dashboard');
  return Number(match[1]);
}

/**
 * Logs in on the platform with one student's credentials and reads the name and the points from the
 * dashboard. `context` is a Puppeteer browser context (isolated cookies); the page is always closed.
 */
export async function trackStudent({
  context,
  username,
  password,
  baseUrl,
  userAgent,
  timeoutMs,
}) {
  const page = await context.newPage();
  try {
    page.setDefaultTimeout(timeoutMs);
    page.setDefaultNavigationTimeout(timeoutMs);
    await page.setUserAgent(userAgent);
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });

    // Open the login form, then fill it. Credentials only ever travel to the platform's own form.
    await page.locator("::-p-xpath(//a[contains(., 'Entrar')])").click();
    await page.waitForSelector('#username');
    await page.type('#username', username);
    await page.type('#password', password);
    await page.locator('#kc-login').click();

    await page.waitForSelector('#dashboard-student');
    const welcomeText = await page.$eval(
      'h1.welcome-title',
      (el) => el.textContent,
    );
    const pointsText = await page.$eval(
      '#gami-point .gami-item',
      (el) => el.textContent,
    );

    return {
      name: parseStudentName(welcomeText),
      points: parsePoints(pointsText),
    };
  } finally {
    await page.close().catch(() => {});
  }
}

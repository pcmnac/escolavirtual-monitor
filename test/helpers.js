import { vi } from 'vitest';

/** A fake Puppeteer page that serves the (fake) dashboard texts of a fixture. */
export function fakePage(fixture) {
  const clicked = [];
  const typed = {};
  const page = {
    clicked,
    typed,
    setDefaultTimeout: vi.fn(),
    setDefaultNavigationTimeout: vi.fn(),
    setUserAgent: vi.fn(),
    setViewport: vi.fn(),
    goto: vi.fn(),
    waitForSelector: vi.fn(),
    locator: (selector) => ({ click: async () => clicked.push(selector) }),
    type: async (selector, text) => {
      typed[selector] = text;
    },
    $eval: async (selector) => {
      if (selector === 'h1.welcome-title') return fixture.welcomeText;
      if (selector === '#gami-point .gami-item') return fixture.pointsText;
      throw new Error(`unexpected selector ${selector}`);
    },
    close: vi.fn(async () => {}),
  };
  return page;
}

export function fakeContext(page) {
  return { newPage: async () => page, close: vi.fn(async () => {}) };
}

export function silentLogger() {
  return { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

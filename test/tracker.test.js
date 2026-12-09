import { describe, expect, it } from 'vitest';
import fixture from './fixtures/dashboard.json' with { type: 'json' };
import { fakeContext, fakePage } from './helpers.js';
import {
  parsePoints,
  parseStudentName,
  trackStudent,
  TrackerError,
} from '../src/tracker.js';

const options = {
  username: 'fake-login',
  password: 'fake-secret',
  baseUrl: 'https://example.test',
  userAgent: 'test-agent',
  timeoutMs: 1234,
};

describe('parsers', () => {
  it('extract the name and the points', () => {
    expect(parseStudentName(fixture.welcomeText)).toBe('Aluno Exemplo');
    expect(parsePoints(fixture.pointsText)).toBe(1234);
  });

  it('fail with a TrackerError when the page changed', () => {
    expect(() => parseStudentName('Hello')).toThrow(TrackerError);
    expect(() => parsePoints('no digits')).toThrow(TrackerError);
  });
});

describe('trackStudent', () => {
  it('logs in on a mocked page, applies timeouts and user agent, and closes the page', async () => {
    const page = fakePage(fixture);
    const result = await trackStudent({
      ...options,
      context: fakeContext(page),
    });

    expect(result).toEqual({ name: 'Aluno Exemplo', points: 1234 });
    expect(page.typed).toEqual({
      '#username': 'fake-login',
      '#password': 'fake-secret',
    });
    expect(page.clicked).toContain('#kc-login');
    expect(page.setUserAgent).toHaveBeenCalledWith('test-agent');
    expect(page.setDefaultTimeout).toHaveBeenCalledWith(1234);
    expect(page.goto).toHaveBeenCalledWith('https://example.test', {
      waitUntil: 'domcontentloaded',
    });
    expect(page.close).toHaveBeenCalled();
  });

  it('closes the page when the dashboard never shows up', async () => {
    const page = fakePage(fixture);
    page.waitForSelector.mockImplementation(async (selector) => {
      if (selector === '#dashboard-student') throw new Error('timeout');
    });
    await expect(
      trackStudent({ ...options, context: fakeContext(page) }),
    ).rejects.toThrow('timeout');
    expect(page.close).toHaveBeenCalled();
  });
});

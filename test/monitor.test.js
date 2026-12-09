import { describe, expect, it, vi } from 'vitest';
import { runMonitor } from '../src/monitor.js';
import { silentLogger } from './helpers.js';

function setup({ track, students = 2, dryRun = false } = {}) {
  const context = { close: vi.fn(async () => {}) };
  const browser = {
    createBrowserContext: vi.fn(async () => context),
    close: vi.fn(async () => {}),
  };
  const sleep = vi.fn();
  const notify = vi.fn();
  const logger = silentLogger();
  const config = {
    students: Array.from({ length: students }, (_, i) => ({
      username: `fake${i}`,
      password: `fakepass${i}`,
    })),
    topicArn: 'arn:fake',
    delayMs: 1500,
    timeoutMs: 1000,
    userAgent: 'test-agent',
    baseUrl: 'https://example.test',
    dryRun,
  };
  const run = (extra = {}) =>
    runMonitor({
      config,
      logger,
      launch: async () => browser,
      notify,
      sleep,
      now: () => new Date('2026-01-01T00:00:00Z'),
      track: track ?? (async () => ({ name: 'Aluno Exemplo', points: 10 })),
      ...extra,
    });
  return { run, browser, context, sleep, notify, logger };
}

describe('runMonitor', () => {
  it('tracks students one at a time with a delay in between, notifies and closes the browser', async () => {
    const { run, browser, context, sleep, notify } = setup();
    await run();
    expect(notify).toHaveBeenCalledTimes(2);
    expect(notify.mock.calls[0][0]).toMatchObject({
      topicArn: 'arn:fake',
      subject: 'Pontos de Aluno Exemplo',
    });
    expect(sleep).toHaveBeenCalledTimes(1);
    expect(sleep).toHaveBeenCalledWith(1500);
    expect(context.close).toHaveBeenCalledTimes(2);
    expect(browser.close).toHaveBeenCalledTimes(1);
  });

  it('does not notify on a dry run and never logs the student name', async () => {
    const { run, notify, logger } = setup({ dryRun: true });
    await run();
    expect(notify).not.toHaveBeenCalled();
    expect(JSON.stringify(logger.info.mock.calls)).not.toContain(
      'Aluno Exemplo',
    );
  });

  it('keeps going after a failure, then fails the run and still closes the browser', async () => {
    const track = vi
      .fn()
      .mockRejectedValueOnce(new Error('login failed'))
      .mockResolvedValueOnce({ name: 'Aluno Exemplo', points: 5 });
    const { run, browser, notify, logger } = setup({ track });
    await expect(run()).rejects.toThrow('1 of 2 students failed');
    expect(notify).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      'tracking failed',
      expect.objectContaining({ student: 'student-1' }),
    );
    expect(browser.close).toHaveBeenCalled();
  });

  it('stops between students when interrupted', async () => {
    const controller = new AbortController();
    const { run, browser, notify } = setup({ students: 3 });
    const track = async () => {
      controller.abort();
      return { name: 'Aluno Exemplo', points: 1 };
    };
    await expect(run({ signal: controller.signal, track })).rejects.toThrow(
      '2 of 3 students failed',
    );
    expect(notify).toHaveBeenCalledTimes(1);
    expect(browser.close).toHaveBeenCalled();
  });
});

import { maskName } from './logger.js';
import { trackStudent } from './tracker.js';

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Tracks every configured student one after the other (never in parallel), waiting `delayMs` between
 * them, and notifies the owner. One failing student does not stop the others; the run fails at the
 * end if any did. The browser is always closed, also when interrupted through `signal`.
 */
export async function runMonitor({
  config,
  logger,
  launch,
  notify,
  sleep = defaultSleep,
  signal,
  track = trackStudent,
  now = () => new Date(),
}) {
  const browser = await launch();
  let failures = 0;
  try {
    for (const [index, { username, password }] of config.students.entries()) {
      if (signal?.aborted) {
        logger.warn('interrupted, skipping the remaining students', {
          skipped: config.students.length - index,
        });
        failures += config.students.length - index;
        break;
      }
      if (index > 0) await sleep(config.delayMs);

      const student = `student-${index + 1}`;
      let context;
      try {
        logger.info('tracking student', { student });
        context = await browser.createBrowserContext();
        const { name, points } = await track({
          context,
          username,
          password,
          baseUrl: config.baseUrl,
          userAgent: config.userAgent,
          timeoutMs: config.timeoutMs,
        });
        logger.info('student tracked', {
          student,
          initials: maskName(name),
          points,
        });

        const message = `${name} tem ${points} pontos em ${now().toLocaleString()}`;
        if (config.dryRun) {
          logger.info('dry run, notification not sent', { student });
        } else {
          await notify({
            topicArn: config.topicArn,
            subject: `Pontos de ${name}`,
            message,
          });
          logger.info('notification sent', { student });
        }
      } catch (error) {
        failures += 1;
        logger.error('tracking failed', { student, error });
      } finally {
        await context?.close().catch(() => {});
      }
    }
  } finally {
    await browser
      .close()
      .catch((error) =>
        logger.warn('browser did not close cleanly', { error }),
      );
  }
  if (failures > 0) {
    throw new Error(`${failures} of ${config.students.length} students failed`);
  }
}

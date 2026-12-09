import { launchBrowser } from './browser.js';
import { loadConfig } from './config.js';
import { createLogger } from './logger.js';
import { runMonitor } from './monitor.js';
import { createSnsNotifier } from './notifier.js';

/** Runs one tracking round. Used by the Lambda `handler` below and by `src/cli.js`. */
export async function main({ env = process.env, signal } = {}) {
  const config = loadConfig(env);
  const logger = createLogger({
    secrets: config.students.flatMap(({ username, password }) => [
      username,
      password,
    ]),
  });
  await runMonitor({
    config,
    logger,
    launch: () => launchBrowser(env),
    notify: config.dryRun ? undefined : createSnsNotifier(),
    signal,
  });
}

// AWS Lambda entry point: the scheduled event carries nothing we need, so it is ignored.
export const handler = async () => main();

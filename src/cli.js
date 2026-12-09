import { main } from './handler.js';

// Credentials come from the environment (.env through `npm run track`), never from argv.
const controller = new AbortController();
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => controller.abort());
}

try {
  await main({ signal: controller.signal });
} catch (error) {
  console.error(JSON.stringify({ level: 'error', message: error.message }));
  process.exitCode = 1;
}

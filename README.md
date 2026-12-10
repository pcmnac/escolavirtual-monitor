# Escola Virtual Monitor

A small Puppeteer script that logs in to [escolavirtual.pt](https://escolavirtual.pt) with a student's own account, reads the student's name and points from the dashboard, and sends an alert through an AWS SNS topic. I created it to follow my kids' progress and made it public in case it is useful to others. It is meant to run once a day as an AWS Lambda (Serverless Framework), but it also runs locally.

## Responsible use

- **You are responsible for how you use this.** Use it only with accounts you own or that belong to **your own children**, and only with the knowledge of whoever the account belongs to. Check and comply with the platform's terms of use before running it.
- The data it handles is **personal data of minors, plus their credentials**. The project is built to keep both out of sight: credentials come only from environment variables (never from command-line arguments, never logged), logs are structured and redact names and logins, nothing personal is committed or used in tests (fake fixtures only), and any file the script might write belongs in the git-ignored `output/` folder.
- It is deliberately slow and polite: students are tracked one at a time, at least one second apart (5 s by default), with a timeout on every page, an identifying `User-Agent` and a cap on the number of students (`MAX_STUDENTS`, default 10). Do not use it to scrape at scale.
- The alert text (student name and points) goes to your own SNS topic, and Lambda environment variables hold the credentials in clear text for whoever can read the function configuration. Keep the AWS account locked down.

## Requirements

- [Node.js](https://nodejs.org/) 22.12 or newer
- An AWS account with an SNS topic (for alerts) and the [Serverless Framework](https://www.serverless.com/) to deploy
- For local runs only: an installed Chrome or Chromium. **Nothing downloads a browser**: the project uses `puppeteer-core`; on Lambda the Chromium bundled in `@sparticuz/chromium` is used.

## Install and configure

```sh
npm ci
cp .env.example .env   # then edit it; .env is git-ignored
```

| Variable                    | Meaning                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `STUDENTS`                  | `login1:password1,login2:password2` (required)                                     |
| `SNS_TOPIC_ARN`             | SNS topic that receives the alerts (required unless `DRY_RUN=true`)                |
| `DELAY_BETWEEN_STUDENTS_MS` | Pause between students, min 1000, default 5000                                     |
| `TIMEOUT_MS`                | Timeout for each page action, default 30000                                        |
| `MAX_STUDENTS`              | Maximum number of students accepted, default 10                                    |
| `USER_AGENT`                | Overrides the default `escolavirtual-monitor/1.0 (+repo URL)` agent                |
| `DRY_RUN`                   | `true` reads the points but does not publish to SNS                                |
| `PUPPETEER_EXECUTABLE_PATH` | Chrome/Chromium to use locally. When unset, `@sparticuz/chromium` (Lambda) is used |

## Usage

Local run (reads `.env`, needs AWS credentials in your environment unless `DRY_RUN=true`):

```sh
PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium DRY_RUN=true npm run track
```

Deploy to AWS Lambda (daily at 08:00 UTC, change the cron expression in `serverless.yml` if you want):

```sh
sls deploy
```

`serverless.yml` runs `src/handler.handler` on `nodejs22.x` with 1600 MB and a 300 s timeout.

## Scripts

| Script                            | What it does                                  |
| --------------------------------- | --------------------------------------------- |
| `npm run track`                   | Runs one tracking round locally               |
| `npm run lint`                    | ESLint 9                                      |
| `npm run format` / `format:check` | Prettier                                      |
| `npm test`                        | Vitest (mocked pages, no browser, no network) |
| `npm run check`                   | lint + format check + tests                   |

## Layout

- `src/config.js`: reads and validates the environment (without echoing secrets in errors).
- `src/tracker.js`: the Puppeteer flow for one student (login, read name and points) on an isolated browser context.
- `src/monitor.js`: runs the students one by one with a delay, notifies, keeps going after a failure and always closes the browser (also on SIGINT/SIGTERM).
- `src/notifier.js`, `src/browser.js`, `src/logger.js`: SNS publishing, browser launch, structured PII-masking logs.
- `src/handler.js`: Lambda entry point; `src/cli.js`: local entry point.
- `test/`: Vitest tests with fake data fixtures.

## Supply-chain protections

- **No dependency install scripts.** `ignore-scripts=true` in `.npmrc`. This also means no browser download: the `puppeteer` package fetches Chromium in its install script, which we do not want; `puppeteer-core` has no such step, and CI sets `PUPPETEER_SKIP_DOWNLOAD=true` anyway.
- **Exact versions, no ranges.** `save-exact=true`; the lockfile is committed and CI installs with `npm ci`.
- **3-day quarantine.** `min-release-age=3` (days) in `.npmrc`.
- **Engines enforced.** `engine-strict=true`; `packageManager` pins the npm version.
- **GitHub Actions pinned by SHA**, `contents: read` permissions, CodeQL and dependency review on pull requests.
- **Dependabot** bumps everything weekly with a 3-day cooldown.
- `npm audit` runs in CI and fails on high or critical advisories.

## Documentation

[AGENTS.md](./AGENTS.md) (guide for coding agents), [docs/adr](./docs/adr/README.md) (decision records) and [CONTRIBUTING.md](./CONTRIBUTING.md).

## Security

See [SECURITY.md](./SECURITY.md).

## License

MIT, see [LICENSE](./LICENSE).

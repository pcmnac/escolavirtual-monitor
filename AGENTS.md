# AGENTS.md

Puppeteer script that logs in to escolavirtual.pt with a student's own account, reads name and points, and sends an AWS SNS alert. Runs daily as an AWS Lambda (Serverless Framework) or locally. Details and the "Responsible use" rules in [README.md](./README.md).

## Layout

- `src/config.js` env parsing and validation; `src/tracker.js` Puppeteer flow for one student.
- `src/monitor.js` runs students one by one with a delay; `src/notifier.js` SNS; `src/browser.js` browser launch; `src/logger.js` PII-masking logs.
- `src/handler.js` Lambda entry; `src/cli.js` local entry.
- `test/` Vitest with fake fixtures; `serverless.yml` Lambda config.
- `.github/workflows/` CI (`ci.yml`) and CodeQL (`codeql.yml`); `.github/dependabot.yml`.
- `docs/adr/` decision records.

## Commands

- `npm ci` install.
- `npm run check` lint, format check and tests (CI also runs `npm audit`). Run it before every PR.
- `npm run lint`, `npm run format` (writes), `npm test` (mocked pages, no browser, no network).
- `npm run track` one local round, reads `.env`; use `DRY_RUN=true` and `PUPPETEER_EXECUTABLE_PATH` (see README).

## Conventions

- Every dependency is an exact version (no `^`, `~`, `*`). `.npmrc` has `save-exact`, `ignore-scripts=true`, `engine-strict`, `audit-level=high`, `min-release-age=3`.
- npm is the package manager (`packageManager` pins it).
- ESM only (`"type": "module"`), Node >= 22.12.
- `puppeteer-core` only; no code or CI step may download a browser (`PUPPETEER_SKIP_DOWNLOAD=true` in CI).
- Credentials come only from the `STUDENTS` environment variable; never argv, never logs.
- GitHub Actions are pinned by full commit SHA with a `# vX.Y.Z` comment.
- Dependabot PRs use the `⬆️` commit prefix.

## Do not

- Do not loosen pins, add `^`/`~`, or switch to pnpm or yarn.
- Do not enable dependency lifecycle scripts or swap in the full `puppeteer` package.
- Do not commit secrets, `.env*`, `output/` or real student data; tests use fake fixtures only.
- Do not log logins, passwords or names; keep the delay, timeout and `MAX_STUDENTS` limits.
- Do not run the real login flow against escolavirtual.pt from automation.
- Do not add deploy jobs or credentials to CI.

# Contributing

## Setup

Node.js 22.12 or newer and npm 11 (`packageManager` pins the exact npm).

```bash
npm ci
npm run check   # lint, format check, tests: what CI runs
```

Tests use mocked pages and fake data: no browser, no network, no real credentials. For a local run copy `.env.example` to `.env` and see the README; read its "Responsible use" section first.

## Flow

1. Branch from `main`; never push to `main`.
2. Make the change and run `npm run check`.
3. Open a pull request to `main`. CI (check, `npm audit`, dependency review on PRs) and CodeQL must pass.

## Commits

Short, imperative subject, optionally with a type prefix (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`). Dependabot uses `⬆️`.

## Dependencies

- Exact versions only. `.npmrc` sets `save-exact`, so `npm install <pkg>` writes an exact version; do not add `^` or `~`.
- Dependency install scripts are disabled (`ignore-scripts=true`). Do not enable them, and do not add anything that downloads a browser.
- Keep npm and commit the updated `package-lock.json`.
- Pin new GitHub Actions by commit SHA with a `# vX.Y.Z` comment.

## Decisions

Design decisions are recorded in [docs/adr](./docs/adr/README.md). Add an ADR when you change one.

## Security

Do not open public issues for vulnerabilities. See [SECURITY.md](./SECURITY.md). Never commit credentials or student data.

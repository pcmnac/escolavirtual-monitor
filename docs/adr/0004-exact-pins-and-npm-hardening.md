# 0004. Exact dependency pins and npm supply-chain settings

- Status: Accepted
- Date: 2026-12-09

## Context

Version ranges and dependency lifecycle scripts let a newly published, possibly malicious release run code on a developer machine or in CI without any reviewable change in the repo.

## Decision

- Every dependency in `package.json` is an exact version, and `package-lock.json` is committed. CI installs with `npm ci`.
- `.npmrc` sets `save-exact=true`, `ignore-scripts=true`, `engine-strict=true`, `audit-level=high` and `min-release-age=3` (versions younger than 3 days are refused).
- `engines.node` is `>=22.12.0` and `packageManager` pins `npm@11.20.0`. The package is `private: true`.
- npm stays the package manager (the repo already used npm).
- `serverless-offline` was dropped as an unused dev plugin; the Serverless Framework is installed globally.

## Consequences

- Upgrades happen through reviewable diffs, mostly Dependabot PRs (see 0005).
- `npm audit` fails the build on high or critical advisories.

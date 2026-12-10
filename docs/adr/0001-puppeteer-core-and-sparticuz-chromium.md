# 0001. Use puppeteer-core and @sparticuz/chromium, never download a browser

- Status: Accepted
- Date: 2026-12-09

## Context

The 2021 version used `chrome-aws-lambda`, which is abandoned, and an old `puppeteer-core` 9. The full `puppeteer` package downloads Chromium from its install script, which conflicts with disabling install scripts (0004).

## Decision

Depend on `puppeteer-core` 26 and `@sparticuz/chromium` (the Chromium build for Lambda). Locally, set `PUPPETEER_EXECUTABLE_PATH` to an installed Chrome or Chromium. CI sets `PUPPETEER_SKIP_DOWNLOAD=true` and the tests use mocked pages, so no browser is needed there. `page.$x` became the `::-p-xpath` selector; the selectors are otherwise unchanged.

## Consequences

- Local runs need a Chrome or Chromium installed by the user.
- The live login flow was not run during the migration (no real credentials or network); only mocked tests cover it.
- Node >= 22.12 and the Lambda runtime `nodejs22.x`.

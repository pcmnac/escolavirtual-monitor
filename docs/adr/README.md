# Architecture decision records

Short records of decisions that shape this repo. Format (MADR-lite): Title, Status, Context, Decision, Consequences.

| ADR                                                     | Title                                                                |
| ------------------------------------------------------- | -------------------------------------------------------------------- |
| [0001](./0001-puppeteer-core-and-sparticuz-chromium.md) | Use puppeteer-core and @sparticuz/chromium, never download a browser |
| [0002](./0002-credentials-from-env-and-masked-logs.md)  | Credentials only from the environment, PII-masking logs              |
| [0003](./0003-polite-bounded-scraping.md)               | Polite, bounded scraping                                             |
| [0004](./0004-exact-pins-and-npm-hardening.md)          | Exact dependency pins and npm supply-chain settings                  |
| [0005](./0005-ci-security-and-dependabot.md)            | CI, code scanning and Dependabot policy                              |

## Adding one

1. Copy the latest file to `NNNN-short-title.md` with the next number.
2. Fill in Title, Status (`Proposed`, `Accepted`, `Superseded by NNNN`), Date, Context, Decision, Consequences.
3. Add it to the table above. Do not rewrite an accepted ADR; supersede it with a new one.

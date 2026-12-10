# 0003. Polite, bounded scraping

- Status: Accepted
- Date: 2026-12-09

## Context

The project scrapes a third-party site and is public. It exists to follow one's own children's progress, not to scrape at scale.

## Decision

- Students are tracked one at a time, at least 1 s apart (`DELAY_BETWEEN_STUDENTS_MS`, default 5000, minimum 1000), with a timeout on every page action (`TIMEOUT_MS`, default 30000).
- `MAX_STUDENTS` caps the number of students (default 10).
- An identifying `User-Agent` is sent (overridable with `USER_AGENT`).
- Each student runs in an isolated browser context; one failing student does not stop the others but fails the run; the browser is always closed, also on SIGINT and SIGTERM.
- `DRY_RUN=true` reads the points without publishing to SNS. `ignoreHTTPSErrors` was removed.
- The README has a "Responsible use" section: only own or one's children's accounts, and comply with the platform's terms.

## Consequences

- A run takes longer; the Lambda timeout was raised from 60 s to 300 s with 1600 MB of memory.
- These limits are part of the behavior; do not remove them to speed up runs.

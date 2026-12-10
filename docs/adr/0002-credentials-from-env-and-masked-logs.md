# 0002. Credentials only from the environment, PII-masking logs

- Status: Accepted
- Date: 2026-12-09

## Context

The script handles students' logins and passwords and the personal data (name, points) of minors. The old handler logged logins and passwords with `console.log`.

## Decision

- Credentials come only from the `STUDENTS` environment variable (`login:password`, comma separated), validated in `src/config.js`, never from command-line arguments. Local runs load `.env` through Node's `--env-file-if-exists` (the `dotenv` package was dropped).
- `src/logger.js` writes structured JSON logs that redact personal data and scrub secrets. Config errors do not echo secrets.
- Nothing personal is committed or used in tests: fixtures are fake. Files the script may write belong in the git-ignored `output/`.

## Consequences

- A password cannot contain a comma, and the password is whatever follows the first colon.
- Lambda environment variables hold the credentials in clear text for anyone who can read the function configuration; the README says to keep the AWS account locked down.
- New log lines must go through the logger.

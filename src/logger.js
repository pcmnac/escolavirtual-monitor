const REDACTED_KEYS = new Set([
  'password',
  'username',
  'login',
  'name',
  'token',
  'authorization',
]);

/** "Ana Maria Silva" -> "A. M. S." so logs can tell students apart without exposing names. */
export function maskName(name) {
  return String(name)
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => `${part[0].toUpperCase()}.`)
    .join(' ');
}

/**
 * Structured JSON logger (one line per event). Keys that may hold personal data are redacted, and
 * every registered secret (logins, passwords) is scrubbed from any string, including error messages.
 */
export function createLogger({
  write = (line) => console.log(line),
  secrets = [],
  now = () => new Date(),
} = {}) {
  const known = secrets.filter(
    (secret) => typeof secret === 'string' && secret.length > 0,
  );

  const scrub = (text) =>
    known.reduce(
      (acc, secret) => acc.split(secret).join('[redacted]'),
      String(text),
    );

  const clean = (value) => {
    if (value instanceof Error)
      return { name: value.name, message: scrub(value.message) };
    if (typeof value === 'string') return scrub(value);
    if (Array.isArray(value)) return value.map(clean);
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, inner]) => [
          key,
          REDACTED_KEYS.has(key.toLowerCase()) ? '[redacted]' : clean(inner),
        ]),
      );
    }
    return value;
  };

  const log =
    (level) =>
    (message, fields = {}) =>
      write(
        JSON.stringify({
          time: now().toISOString(),
          level,
          message: scrub(message),
          ...clean(fields),
        }),
      );

  return { info: log('info'), warn: log('warn'), error: log('error') };
}

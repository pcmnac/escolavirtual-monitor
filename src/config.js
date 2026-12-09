export const DEFAULT_USER_AGENT =
  'escolavirtual-monitor/1.0 (+https://github.com/pcmnac/escolavirtual-monitor; personal use)';

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

/**
 * Parses `login1:password1, login2:password2` into credentials. The password is everything after
 * the first colon. Error messages only name the position of a bad entry, never its content.
 */
export function parseStudents(raw) {
  const entries = String(raw ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (entries.length === 0) {
    throw new ConfigError(
      'STUDENTS is empty: expected "login:password" pairs separated by commas',
    );
  }
  return entries.map((entry, index) => {
    const separator = entry.indexOf(':');
    if (separator <= 0 || separator === entry.length - 1) {
      throw new ConfigError(
        `STUDENTS entry ${index + 1} is not in the "login:password" format`,
      );
    }
    return {
      username: entry.slice(0, separator),
      password: entry.slice(separator + 1),
    };
  });
}

function readInteger(env, name, fallback, { min, max }) {
  const raw = env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new ConfigError(
      `${name} must be an integer between ${min} and ${max}`,
    );
  }
  return value;
}

export function loadConfig(env = process.env) {
  const students = parseStudents(env.STUDENTS);
  const maxStudents = readInteger(env, 'MAX_STUDENTS', 10, { min: 1, max: 50 });
  if (students.length > maxStudents) {
    throw new ConfigError(
      `STUDENTS has ${students.length} entries, above MAX_STUDENTS (${maxStudents})`,
    );
  }
  const dryRun = env.DRY_RUN === 'true';
  const topicArn = env.SNS_TOPIC_ARN;
  if (!dryRun && !topicArn) {
    throw new ConfigError('SNS_TOPIC_ARN is required (or set DRY_RUN=true)');
  }
  return {
    students,
    topicArn,
    dryRun,
    // Politeness: students are tracked one at a time, at least this long apart.
    delayMs: readInteger(env, 'DELAY_BETWEEN_STUDENTS_MS', 5000, {
      min: 1000,
      max: 600000,
    }),
    timeoutMs: readInteger(env, 'TIMEOUT_MS', 30000, {
      min: 1000,
      max: 120000,
    }),
    userAgent: env.USER_AGENT || DEFAULT_USER_AGENT,
    baseUrl: 'https://escolavirtual.pt',
  };
}

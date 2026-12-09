import { describe, expect, it } from 'vitest';
import {
  ConfigError,
  DEFAULT_USER_AGENT,
  loadConfig,
  parseStudents,
} from '../src/config.js';

describe('parseStudents', () => {
  it('parses login:password pairs, keeping colons inside the password', () => {
    expect(parseStudents(' fake1:pass1 , fake2:pa:ss2 ,')).toEqual([
      { username: 'fake1', password: 'pass1' },
      { username: 'fake2', password: 'pa:ss2' },
    ]);
  });

  it('rejects empty input and malformed entries without echoing them', () => {
    expect(() => parseStudents('')).toThrow(ConfigError);
    expect(() => parseStudents(undefined)).toThrow(ConfigError);
    expect(() => parseStudents('fake1:ok, onlylogin')).toThrow(/entry 2/);
    expect(() => parseStudents('fake1:ok, onlylogin')).not.toThrow(/onlylogin/);
    expect(() => parseStudents('fake1:')).toThrow(ConfigError);
  });
});

describe('loadConfig', () => {
  const base = {
    STUDENTS: 'fake1:pass1',
    SNS_TOPIC_ARN: 'arn:aws:sns:eu-west-1:000000000000:fake',
  };

  it('applies polite defaults', () => {
    const config = loadConfig(base);
    expect(config).toMatchObject({
      delayMs: 5000,
      timeoutMs: 30000,
      dryRun: false,
      userAgent: DEFAULT_USER_AGENT,
    });
  });

  it('requires a topic unless it is a dry run', () => {
    expect(() => loadConfig({ STUDENTS: 'fake1:pass1' })).toThrow(
      /SNS_TOPIC_ARN/,
    );
    expect(
      loadConfig({ STUDENTS: 'fake1:pass1', DRY_RUN: 'true' }).dryRun,
    ).toBe(true);
  });

  it('refuses a delay below one second and too many students', () => {
    expect(() =>
      loadConfig({ ...base, DELAY_BETWEEN_STUDENTS_MS: '10' }),
    ).toThrow(/DELAY_BETWEEN_STUDENTS_MS/);
    expect(() =>
      loadConfig({ ...base, MAX_STUDENTS: '1', STUDENTS: 'a:b,c:d' }),
    ).toThrow(/MAX_STUDENTS/);
  });
});

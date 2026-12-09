import { describe, expect, it } from 'vitest';
import { createLogger, maskName } from '../src/logger.js';

describe('maskName', () => {
  it('keeps only initials', () => {
    expect(maskName('Aluno Exemplo da Silva')).toBe('A. E. D. S.');
  });
});

describe('createLogger', () => {
  const lines = [];
  const logger = createLogger({
    write: (line) => lines.push(JSON.parse(line)),
    secrets: ['fake-login', 'fake-secret'],
    now: () => new Date('2026-01-01T00:00:00Z'),
  });

  it('redacts PII keys and scrubs registered secrets from messages and errors', () => {
    logger.error('failed for fake-login', {
      password: 'fake-secret',
      name: 'Aluno Exemplo',
      error: new Error('bad credentials fake-secret'),
      student: 'student-1',
    });
    expect(lines[0]).toEqual({
      time: '2026-01-01T00:00:00.000Z',
      level: 'error',
      message: 'failed for [redacted]',
      password: '[redacted]',
      name: '[redacted]',
      error: { name: 'Error', message: 'bad credentials [redacted]' },
      student: 'student-1',
    });
    expect(JSON.stringify(lines)).not.toMatch(/fake-secret|fake-login|Exemplo/);
  });
});

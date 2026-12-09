import { describe, expect, it, vi } from 'vitest';
import { createSnsNotifier } from '../src/notifier.js';

describe('createSnsNotifier', () => {
  it('publishes the subject and message to the topic', async () => {
    const client = { send: vi.fn() };
    await createSnsNotifier({ client })({
      topicArn: 'arn:fake',
      subject: 'S',
      message: 'M',
    });
    expect(client.send.mock.calls[0][0].input).toEqual({
      TopicArn: 'arn:fake',
      Subject: 'S',
      Message: 'M',
    });
  });
});

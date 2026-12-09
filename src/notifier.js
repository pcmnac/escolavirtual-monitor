import { PublishCommand, SNSClient } from '@aws-sdk/client-sns';

export function createSnsNotifier({ client = new SNSClient() } = {}) {
  return async function sendNotification({ topicArn, subject, message }) {
    await client.send(
      new PublishCommand({
        TopicArn: topicArn,
        Subject: subject,
        Message: message,
      }),
    );
  };
}

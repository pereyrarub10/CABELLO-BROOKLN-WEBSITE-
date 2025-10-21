import twilio from 'twilio';

const client =
  process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

export interface SendSMSOptions {
  to: string;
  body: string;
}

export async function sendSMS({ to, body }: SendSMSOptions) {
  if (!client) {
    console.log('[Mock SMS]', { to, body });
    return { sid: 'mock-sms-id' };
  }

  try {
    const message = await client.messages.create({
      to,
      from: process.env.TWILIO_FROM_NUMBER,
      body,
    });

    return message;
  } catch (error) {
    console.error('SMS send error:', error);
    throw error;
  }
}

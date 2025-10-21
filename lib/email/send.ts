import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail({ to, subject, html, from }: SendEmailOptions) {
  if (!process.env.RESEND_API_KEY) {
    console.log('[Mock Email]', { to, subject });
    return { id: 'mock-email-id' };
  }

  try {
    const result = await resend.emails.send({
      from: from || process.env.FROM_EMAIL || 'noreply@salon.app',
      to,
      subject,
      html,
    });

    return result;
  } catch (error) {
    console.error('Email send error:', error);
    throw error;
  }
}

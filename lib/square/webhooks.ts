import { createHmac } from 'crypto';

export function verifySquareWebhook(body: string, signature: string, url: string): boolean {
  const webhookSignatureKey = process.env.SQUARE_WEBHOOK_SIGNATURE_KEY;

  if (!webhookSignatureKey) {
    console.warn('SQUARE_WEBHOOK_SIGNATURE_KEY not set, skipping verification');
    return true; // Allow in development
  }

  const hmac = createHmac('sha256', webhookSignatureKey);
  hmac.update(url + body);
  const hash = hmac.digest('base64');

  return hash === signature;
}

export type SquareWebhookEvent =
  | 'appointment.created'
  | 'appointment.updated'
  | 'appointment.canceled'
  | 'payment.created'
  | 'payment.updated'
  | 'loyalty.account.created'
  | 'loyalty.event.created'
  | 'subscription.created'
  | 'subscription.updated'
  | 'subscription.canceled';

export interface SquareWebhookPayload {
  merchant_id: string;
  type: SquareWebhookEvent;
  event_id: string;
  created_at: string;
  data: {
    type: string;
    id: string;
    object: any;
  };
}

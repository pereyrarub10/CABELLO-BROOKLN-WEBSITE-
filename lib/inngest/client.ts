import { Inngest } from 'inngest';

export const inngest = new Inngest({
  id: 'salon-app',
  eventKey: process.env.INNGEST_EVENT_KEY,
});

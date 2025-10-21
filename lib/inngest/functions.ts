import { inngest } from './client';
import { prisma } from '@/lib/db';
import { sendEmail } from '@/lib/email/send';
import { sendSMS } from '@/lib/sms/send';
import { addHours, addDays, subDays } from 'date-fns';

// Booking reminder - 24 hours before
export const bookingReminder24h = inngest.createFunction(
  { id: 'booking-reminder-24h', name: 'Send 24h Booking Reminder' },
  { cron: '0 9 * * *' }, // Run daily at 9 AM
  async ({ step }) => {
    const tomorrow = addHours(new Date(), 24);
    const bookings = await step.run('fetch-bookings', async () => {
      return prisma.booking.findMany({
        where: {
          startAt: {
            gte: tomorrow,
            lte: addHours(tomorrow, 1),
          },
          status: 'CONFIRMED',
        },
        include: {
          client: true,
          service: true,
          staff: { include: { user: true } },
        },
      });
    });

    for (const booking of bookings) {
      await step.run(`remind-${booking.id}`, async () => {
        if (booking.client.email) {
          await sendEmail({
            to: booking.client.email,
            subject: 'Appointment Reminder - Tomorrow',
            html: `Hi ${booking.client.name}, your appointment with ${booking.staff.displayName} for ${booking.service.name} is tomorrow at ${booking.startAt.toLocaleTimeString()}.`,
          });
        }

        if (booking.client.phone && booking.client.marketingOptIn) {
          await sendSMS({
            to: booking.client.phone,
            body: `Reminder: Your appointment tomorrow at ${booking.startAt.toLocaleTimeString()}. See you soon!`,
          });
        }
      });
    }

    return { reminded: bookings.length };
  }
);

// Booking reminder - 2 hours before
export const bookingReminder2h = inngest.createFunction(
  { id: 'booking-reminder-2h', name: 'Send 2h Booking Reminder' },
  { cron: '*/30 * * * *' }, // Run every 30 minutes
  async ({ step }) => {
    const twoHoursLater = addHours(new Date(), 2);
    const bookings = await step.run('fetch-bookings', async () => {
      return prisma.booking.findMany({
        where: {
          startAt: {
            gte: twoHoursLater,
            lte: addHours(twoHoursLater, 0.5),
          },
          status: 'CONFIRMED',
        },
        include: {
          client: true,
          service: true,
        },
      });
    });

    for (const booking of bookings) {
      await step.run(`remind-${booking.id}`, async () => {
        if (booking.client.phone && booking.client.marketingOptIn) {
          await sendSMS({
            to: booking.client.phone,
            body: `Your appointment is in 2 hours. We look forward to seeing you!`,
          });
        }
      });
    }

    return { reminded: bookings.length };
  }
);

// Winback campaign - clients who haven't visited in 60+ days
export const winbackCampaign = inngest.createFunction(
  { id: 'winback-campaign', name: 'Winback Inactive Clients' },
  { cron: '0 10 * * 1' }, // Run weekly on Monday at 10 AM
  async ({ step }) => {
    const cutoffDate = subDays(new Date(), 60);

    const inactiveClients = await step.run('find-inactive-clients', async () => {
      const bookings = await prisma.booking.groupBy({
        by: ['clientId'],
        where: {
          status: 'COMPLETED',
        },
        _max: {
          startAt: true,
        },
      });

      return bookings
        .filter((b) => b._max.startAt && b._max.startAt < cutoffDate)
        .map((b) => b.clientId);
    });

    const clients = await step.run('fetch-client-details', async () => {
      return prisma.user.findMany({
        where: {
          id: { in: inactiveClients },
          marketingOptIn: true,
        },
      });
    });

    for (const client of clients) {
      await step.run(`winback-${client.id}`, async () => {
        if (client.email) {
          await sendEmail({
            to: client.email,
            subject: "We miss you! Here's 20% off your next visit",
            html: `Hi ${client.name}, it's been a while! Book now and get 20% off your next service.`,
          });
        }
      });
    }

    return { contacted: clients.length };
  }
);

// Low stock alerts
export const lowStockAlerts = inngest.createFunction(
  { id: 'low-stock-alerts', name: 'Send Low Stock Alerts' },
  { cron: '0 8 * * *' }, // Run daily at 8 AM
  async ({ step }) => {
    const lowStockItems = await step.run('find-low-stock', async () => {
      return prisma.inventoryItem.findMany({
        where: {
          stockQty: {
            lte: prisma.inventoryItem.fields.lowStockThreshold,
          },
          active: true,
        },
      });
    });

    if (lowStockItems.length > 0) {
      await step.run('notify-admin', async () => {
        const admins = await prisma.user.findMany({
          where: { role: 'ADMIN' },
        });

        for (const admin of admins) {
          if (admin.email) {
            await sendEmail({
              to: admin.email,
              subject: `Low Stock Alert: ${lowStockItems.length} items`,
              html: `The following items are low in stock: ${lowStockItems.map((i) => i.name).join(', ')}`,
            });
          }
        }
      });
    }

    return { lowStockCount: lowStockItems.length };
  }
);

export const allFunctions = [
  bookingReminder24h,
  bookingReminder2h,
  winbackCampaign,
  lowStockAlerts,
];

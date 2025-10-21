import { NextRequest, NextResponse } from 'next/server';
import { verifySquareWebhook, SquareWebhookPayload } from '@/lib/square/webhooks';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-square-hmacsha256-signature') || '';
    const url = req.url;

    // Verify webhook signature
    if (!verifySquareWebhook(body, signature, url)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const payload: SquareWebhookPayload = JSON.parse(body);

    switch (payload.type) {
      case 'appointment.created':
      case 'appointment.updated':
        await handleAppointmentEvent(payload);
        break;

      case 'appointment.canceled':
        await handleAppointmentCancellation(payload);
        break;

      case 'payment.created':
      case 'payment.updated':
        await handlePaymentEvent(payload);
        break;

      case 'subscription.created':
      case 'subscription.updated':
        await handleSubscriptionEvent(payload);
        break;

      case 'subscription.canceled':
        await handleSubscriptionCancellation(payload);
        break;

      default:
        console.log('Unhandled webhook type:', payload.type);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

async function handleAppointmentEvent(payload: SquareWebhookPayload) {
  const appointment = payload.data.object;

  // Find or create booking
  const existingBooking = await prisma.booking.findUnique({
    where: { squareAppointmentId: appointment.id },
  });

  if (existingBooking) {
    await prisma.booking.update({
      where: { id: existingBooking.id },
      data: {
        startAt: new Date(appointment.start_at),
        endAt: new Date(
          new Date(appointment.start_at).getTime() + appointment.duration_minutes * 60000
        ),
        status: mapSquareStatus(appointment.status),
      },
    });
  }
  // Note: New bookings are typically created via our API first
}

async function handleAppointmentCancellation(payload: SquareWebhookPayload) {
  const appointment = payload.data.object;

  await prisma.booking.updateMany({
    where: { squareAppointmentId: appointment.id },
    data: {
      status: 'CANCELLED',
      cancelledAt: new Date(),
    },
  });
}

async function handlePaymentEvent(payload: SquareWebhookPayload) {
  const payment = payload.data.object;

  // Update order with payment info
  await prisma.order.updateMany({
    where: { squarePaymentId: payment.id },
    data: {
      status: payment.status === 'COMPLETED' ? 'COMPLETED' : 'PROCESSING',
      paidAt: payment.status === 'COMPLETED' ? new Date() : null,
    },
  });
}

async function handleSubscriptionEvent(payload: SquareWebhookPayload) {
  const subscription = payload.data.object;

  const existingMembership = await prisma.membership.findUnique({
    where: { squareSubscriptionId: subscription.id },
  });

  if (existingMembership) {
    await prisma.membership.update({
      where: { id: existingMembership.id },
      data: {
        status: mapSubscriptionStatus(subscription.status),
        renewsAt: subscription.charged_through_date
          ? new Date(subscription.charged_through_date)
          : existingMembership.renewsAt,
      },
    });
  }
}

async function handleSubscriptionCancellation(payload: SquareWebhookPayload) {
  const subscription = payload.data.object;

  await prisma.membership.updateMany({
    where: { squareSubscriptionId: subscription.id },
    data: {
      status: 'CANCELLED',
      cancelledAt: new Date(),
    },
  });
}

function mapSquareStatus(status: string) {
  const statusMap: Record<string, any> = {
    ACCEPTED: 'CONFIRMED',
    CANCELLED: 'CANCELLED',
    NO_SHOW: 'NO_SHOW',
    COMPLETED: 'COMPLETED',
  };
  return statusMap[status] || 'PENDING';
}

function mapSubscriptionStatus(status: string) {
  const statusMap: Record<string, any> = {
    ACTIVE: 'ACTIVE',
    PAUSED: 'PAUSED',
    CANCELED: 'CANCELLED',
    DEACTIVATED: 'EXPIRED',
  };
  return statusMap[status] || 'ACTIVE';
}

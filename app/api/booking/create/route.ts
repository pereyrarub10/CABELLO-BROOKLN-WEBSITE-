import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getSquareApi, mockSquare } from '@/lib/square/client';
import { z } from 'zod';

const createBookingSchema = z.object({
  serviceId: z.string(),
  staffId: z.string(),
  startAt: z.string().datetime(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { serviceId, staffId, startAt, notes } = createBookingSchema.parse(body);

    // Get service and staff details
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    const staff = await prisma.staff.findUnique({ where: { id: staffId } });

    if (!service || !staff) {
      return NextResponse.json({ error: 'Service or staff not found' }, { status: 404 });
    }

    const startDate = new Date(startAt);
    const endDate = new Date(startDate.getTime() + service.durationMins * 60000);

    // Create appointment in Square (if not in mock mode)
    let squareAppointmentId: string | undefined;

    if (process.env.MOCK_SQUARE === 'true') {
      const result = await mockSquare.createAppointment({
        startAt: startDate.toISOString(),
        durationMinutes: service.durationMins,
      });
      squareAppointmentId = result.appointment.id;
    } else {
      const squareApi = getSquareApi();
      // In production, call actual Square API
      // const result = await squareApi.bookingsApi.createBooking({...});
      // squareAppointmentId = result.result.booking?.id;
    }

    // Create booking in database
    const booking = await prisma.booking.create({
      data: {
        clientId: session.user.id,
        serviceId,
        staffId,
        startAt: startDate,
        endAt: endDate,
        status: 'CONFIRMED',
        notes,
        squareAppointmentId,
      },
      include: {
        service: true,
        staff: { include: { user: true } },
      },
    });

    // TODO: Send confirmation email/SMS via job queue

    return NextResponse.json({ booking });
  } catch (error) {
    console.error('Booking creation error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}

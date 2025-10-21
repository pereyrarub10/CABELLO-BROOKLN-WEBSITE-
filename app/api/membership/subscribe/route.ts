import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { addMonths } from 'date-fns';

const subscribeSchema = z.object({
  planId: z.string(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { planId } = subscribeSchema.parse(body);

    // Check if plan exists
    const plan = await prisma.membershipPlan.findUnique({
      where: { id: planId },
    });

    if (!plan || !plan.active) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
    }

    // Check for existing active membership
    const existingMembership = await prisma.membership.findFirst({
      where: {
        clientId: session.user.id,
        status: 'ACTIVE',
      },
    });

    if (existingMembership) {
      return NextResponse.json(
        { error: 'You already have an active membership' },
        { status: 400 }
      );
    }

    // Create subscription in Square
    // TODO: Integrate with Square Subscriptions API

    // Create membership
    const renewsAt = addMonths(new Date(), 1);

    const membership = await prisma.membership.create({
      data: {
        clientId: session.user.id,
        planId,
        status: 'ACTIVE',
        renewsAt,
        squareSubscriptionId: `mock-subscription-${Date.now()}`,
      },
      include: {
        plan: true,
      },
    });

    return NextResponse.json({ membership });
  } catch (error) {
    console.error('Subscription error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 });
  }
}

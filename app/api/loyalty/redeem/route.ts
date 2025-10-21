import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const redeemPointsSchema = z.object({
  points: z.number().positive(),
  refId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { points, refId } = redeemPointsSchema.parse(body);

    // Get current balance
    const latestEntry = await prisma.loyaltyLedger.findFirst({
      where: { clientId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    const currentBalance = latestEntry?.points || 0;

    if (currentBalance < points) {
      return NextResponse.json({ error: 'Insufficient points' }, { status: 400 });
    }

    const newBalance = currentBalance - points;

    // Create redemption entry
    const entry = await prisma.loyaltyLedger.create({
      data: {
        clientId: session.user.id,
        points: newBalance,
        delta: -points,
        source: 'REDEMPTION',
        refId,
        notes: 'Points redeemed for discount',
      },
    });

    return NextResponse.json({ entry, newBalance, creditCents: Math.floor(points / 10) });
  } catch (error) {
    console.error('Loyalty redemption error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to redeem points' }, { status: 500 });
  }
}

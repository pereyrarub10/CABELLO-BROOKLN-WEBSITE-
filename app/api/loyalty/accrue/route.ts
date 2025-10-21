import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const accruePointsSchema = z.object({
  clientId: z.string(),
  points: z.number().positive(),
  source: z.string(),
  refId: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { clientId, points, source, refId, notes } = accruePointsSchema.parse(body);

    // Get current balance
    const latestEntry = await prisma.loyaltyLedger.findFirst({
      where: { clientId },
      orderBy: { createdAt: 'desc' },
    });

    const currentBalance = latestEntry?.points || 0;
    const newBalance = currentBalance + points;

    // Create ledger entry
    const entry = await prisma.loyaltyLedger.create({
      data: {
        clientId,
        points: newBalance,
        delta: points,
        source,
        refId,
        notes,
      },
    });

    return NextResponse.json({ entry, newBalance });
  } catch (error) {
    console.error('Loyalty accrual error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to accrue points' }, { status: 500 });
  }
}

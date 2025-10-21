import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get latest loyalty balance
    const latestEntry = await prisma.loyaltyLedger.findFirst({
      where: { clientId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    const balance = latestEntry?.points || 0;

    return NextResponse.json({ balance, points: balance });
  } catch (error) {
    console.error('Loyalty balance error:', error);
    return NextResponse.json({ error: 'Failed to fetch balance' }, { status: 500 });
  }
}

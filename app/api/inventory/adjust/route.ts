import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const adjustStockSchema = z.object({
  itemId: z.string(),
  adjustment: z.number().int(),
  reason: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { itemId, adjustment, reason } = adjustStockSchema.parse(body);

    const item = await prisma.inventoryItem.update({
      where: { id: itemId },
      data: {
        stockQty: {
          increment: adjustment,
        },
      },
    });

    // TODO: Log adjustment in audit trail

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Stock adjustment error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to adjust stock' }, { status: 500 });
  }
}

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';

export default async function MembershipsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/');
  }

  const plans = await prisma.membershipPlan.findMany({
    where: { active: true },
    include: {
      memberships: {
        where: { status: 'ACTIVE' },
      },
    },
  });

  const activeMemberships = await prisma.membership.findMany({
    where: { status: 'ACTIVE' },
    include: {
      client: true,
      plan: true,
    },
    orderBy: { renewsAt: 'asc' },
    take: 10,
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-4xl font-bold">Membership Management</h1>
        <Button>Create New Plan</Button>
      </div>

      {/* Plans Overview */}
      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-2xl font-bold">{formatCurrency(plan.monthlyPriceCents)}/mo</p>
                <p className="text-sm text-muted-foreground">
                  {plan.memberships.length} active members
                </p>
                <div className="pt-4">
                  <Button variant="outline" size="sm" className="w-full">
                    Edit Plan
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Active Memberships */}
      <Card>
        <CardHeader>
          <CardTitle>Active Memberships</CardTitle>
          <CardDescription>Recent and upcoming renewals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeMemberships.map((membership) => (
              <div
                key={membership.id}
                className="flex items-center justify-between border-b pb-4"
              >
                <div>
                  <p className="font-semibold">{membership.client.name}</p>
                  <p className="text-sm text-muted-foreground">{membership.plan.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">Renews: {formatDate(membership.renewsAt)}</p>
                  <Button variant="ghost" size="sm">
                    Manage
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

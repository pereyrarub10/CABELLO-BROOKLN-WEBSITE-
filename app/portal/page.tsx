import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Calendar, Award, CreditCard, Package } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

export default async function PortalPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/signin');
  }

  // Fetch user data
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      bookingsAsClient: {
        where: {
          startAt: { gte: new Date() },
          status: { in: ['PENDING', 'CONFIRMED'] },
        },
        include: {
          service: true,
          staff: { include: { user: true } },
        },
        orderBy: { startAt: 'asc' },
        take: 5,
      },
      memberships: {
        where: { status: 'ACTIVE' },
        include: { plan: true },
        take: 1,
      },
    },
  });

  // Get loyalty balance
  const latestLoyalty = await prisma.loyaltyLedger.findFirst({
    where: { clientId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  const loyaltyPoints = latestLoyalty?.points || 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Welcome back, {user?.name}!</h1>
          <p className="text-muted-foreground">Manage your appointments and rewards</p>
        </div>
        <Link href="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
      </div>

      {/* Quick Stats */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Visits</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{user?.bookingsAsClient.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Loyalty Points</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loyaltyPoints}</div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(Math.floor(loyaltyPoints / 10))} credit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Membership</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {user?.memberships[0] ? user.memberships[0].plan.name : 'None'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Link href="/booking">
              <Button size="sm" className="w-full">
                Book Now
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Appointments */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Upcoming Appointments</CardTitle>
          <CardDescription>Your scheduled visits</CardDescription>
        </CardHeader>
        <CardContent>
          {user?.bookingsAsClient && user.bookingsAsClient.length > 0 ? (
            <div className="space-y-4">
              {user.bookingsAsClient.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between border-b pb-4">
                  <div>
                    <p className="font-semibold">{booking.service.name}</p>
                    <p className="text-sm text-muted-foreground">
                      with {booking.staff.displayName}
                    </p>
                    <p className="text-sm text-muted-foreground">{formatDate(booking.startAt)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Reschedule
                    </Button>
                    <Button variant="destructive" size="sm">
                      Cancel
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No upcoming appointments</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

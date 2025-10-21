import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, Calendar, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { startOfMonth, endOfMonth } from 'date-fns';

export default async function AdminDashboard() {
  const session = await auth();

  if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'STAFF')) {
    redirect('/');
  }

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  // Get monthly revenue
  const monthlyOrders = await prisma.order.aggregate({
    where: {
      createdAt: { gte: monthStart, lte: monthEnd },
      status: 'COMPLETED',
    },
    _sum: { totalCents: true },
    _count: true,
  });

  const monthlyRevenue = monthlyOrders._sum.totalCents || 0;
  const orderCount = monthlyOrders._count || 0;

  // Get bookings this month
  const bookingsThisMonth = await prisma.booking.count({
    where: {
      startAt: { gte: monthStart, lte: monthEnd },
      status: { not: 'CANCELLED' },
    },
  });

  // Get new clients this month
  const newClients = await prisma.user.count({
    where: {
      createdAt: { gte: monthStart, lte: monthEnd },
      role: 'CLIENT',
    },
  });

  // Get upcoming bookings today
  const todayBookings = await prisma.booking.findMany({
    where: {
      startAt: {
        gte: new Date(now.setHours(0, 0, 0, 0)),
        lte: new Date(now.setHours(23, 59, 59, 999)),
      },
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
    include: {
      client: true,
      service: true,
      staff: { include: { user: true } },
    },
    orderBy: { startAt: 'asc' },
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-4xl font-bold">Admin Dashboard</h1>

      {/* KPI Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(monthlyRevenue)}</div>
            <p className="text-xs text-muted-foreground">{orderCount} orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bookings This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bookingsThisMonth}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newClients}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(orderCount > 0 ? Math.floor(monthlyRevenue / orderCount) : 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s Schedule</CardTitle>
          <CardDescription>Upcoming appointments</CardDescription>
        </CardHeader>
        <CardContent>
          {todayBookings.length > 0 ? (
            <div className="space-y-4">
              {todayBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between border-b pb-4">
                  <div>
                    <p className="font-semibold">
                      {booking.startAt.toLocaleTimeString()} - {booking.service.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {booking.client.name} with {booking.staff.displayName}
                    </p>
                  </div>
                  <div className="rounded-full bg-primary/10 px-3 py-1 text-sm">
                    {booking.status}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No appointments scheduled for today</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

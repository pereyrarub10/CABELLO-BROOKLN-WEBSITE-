import { prisma } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { Check } from 'lucide-react';

export default async function MembershipPublicPage() {
  const plans = await prisma.membershipPlan.findMany({
    where: { active: true },
    orderBy: { monthlyPriceCents: 'asc' },
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <Link href="/" className="text-sm text-muted-foreground hover:underline">
          &larr; Back to home
        </Link>
      </div>

      <div className="mb-12 text-center">
        <h1 className="mb-4 text-4xl font-bold">Membership Plans</h1>
        <p className="text-xl text-muted-foreground">
          Unlock exclusive perks and save on every visit
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => {
          const perks = plan.perksJSON as any;

          return (
            <Card key={plan.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="mb-6">
                  <p className="text-4xl font-bold">{formatCurrency(plan.monthlyPriceCents)}</p>
                  <p className="text-sm text-muted-foreground">per month</p>
                </div>

                <div className="space-y-3">
                  {perks.discountPercent && (
                    <div className="flex items-start gap-2">
                      <Check className="mt-0.5 h-5 w-5 text-primary" />
                      <span>{perks.discountPercent}% off all services</span>
                    </div>
                  )}
                  {perks.priorityBooking && (
                    <div className="flex items-start gap-2">
                      <Check className="mt-0.5 h-5 w-5 text-primary" />
                      <span>Priority booking access</span>
                    </div>
                  )}
                  {perks.freeAddOns?.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Check className="mt-0.5 h-5 w-5 text-primary" />
                      <span>Free add-ons: {perks.freeAddOns.join(', ')}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-2">
                    <Check className="mt-0.5 h-5 w-5 text-primary" />
                    <span>Exclusive member events</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="mt-0.5 h-5 w-5 text-primary" />
                    <span>Birthday month special</span>
                  </div>
                </div>

                <div className="mt-8">
                  <Button className="w-full">Subscribe Now</Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

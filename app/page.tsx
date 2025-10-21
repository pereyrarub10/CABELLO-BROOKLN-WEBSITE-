import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Scissors, Calendar, ShoppingBag, Award } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/10 to-background py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="mb-6 text-5xl font-bold tracking-tight">
            Welcome to Cabello Brooklyn
          </h1>
          <p className="mb-8 text-xl text-muted-foreground">
            Experience luxury hair care and styling at Brooklyn&apos;s premier salon
          </p>
          <div className="flex justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/booking">Book Appointment</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/membership">View Memberships</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold">Our Services</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <Scissors className="mb-2 h-8 w-8" />
                <CardTitle>Haircuts & Styling</CardTitle>
                <CardDescription>Expert cuts and styles for all hair types</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Calendar className="mb-2 h-8 w-8" />
                <CardTitle>Easy Booking</CardTitle>
                <CardDescription>Book online 24/7 with real-time availability</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <ShoppingBag className="mb-2 h-8 w-8" />
                <CardTitle>Premium Products</CardTitle>
                <CardDescription>Shop professional hair care products</CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Award className="mb-2 h-8 w-8" />
                <CardTitle>Loyalty Rewards</CardTitle>
                <CardDescription>Earn points with every visit and purchase</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-16 text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold">Ready to transform your look?</h2>
          <p className="mb-8 text-lg">Book your appointment today and experience the difference</p>
          <Button asChild size="lg" variant="secondary">
            <Link href="/booking">Schedule Now</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 Cabello Brooklyn. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <Link href="/portal" className="hover:underline">
              Client Portal
            </Link>
            <Link href="/admin" className="hover:underline">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

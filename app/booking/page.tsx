'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function BookingPage() {
  const [step, setStep] = useState(1);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8">
        <Link href="/" className="text-sm text-muted-foreground hover:underline">
          &larr; Back to home
        </Link>
      </div>

      <h1 className="mb-8 text-4xl font-bold">Book Your Appointment</h1>

      {/* Progress Steps */}
      <div className="mb-8 flex justify-between">
        {['Service', 'Staff', 'Date & Time', 'Confirm'].map((label, idx) => (
          <div key={label} className="flex flex-1 items-center">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full ${
                step > idx + 1
                  ? 'bg-primary text-primary-foreground'
                  : step === idx + 1
                    ? 'border-2 border-primary bg-background'
                    : 'bg-muted'
              }`}
            >
              {idx + 1}
            </div>
            {idx < 3 && <div className="h-1 flex-1 bg-muted" />}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1 && 'Select a Service'}
            {step === 2 && 'Choose Your Stylist'}
            {step === 3 && 'Pick Date & Time'}
            {step === 4 && 'Confirm Booking'}
          </CardTitle>
          <CardDescription>
            {step === 1 && 'What service would you like?'}
            {step === 2 && 'Who would you like to book with?'}
            {step === 3 && 'When would you like to come in?'}
            {step === 4 && 'Review and confirm your appointment'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <div className="cursor-pointer rounded-lg border p-4 hover:border-primary">
                <h3 className="font-semibold">Haircut & Style</h3>
                <p className="text-sm text-muted-foreground">60 min • $65</p>
              </div>
              <div className="cursor-pointer rounded-lg border p-4 hover:border-primary">
                <h3 className="font-semibold">Color Treatment</h3>
                <p className="text-sm text-muted-foreground">120 min • $150</p>
              </div>
              <div className="cursor-pointer rounded-lg border p-4 hover:border-primary">
                <h3 className="font-semibold">Blowout</h3>
                <p className="text-sm text-muted-foreground">45 min • $45</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Select your preferred stylist (coming soon - live data from Square)
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Available times will be shown here (integrated with Square Appointments)
              </p>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Booking confirmation details</p>
            </div>
          )}

          <div className="mt-6 flex justify-between">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                Previous
              </Button>
            )}
            {step < 4 && (
              <Button onClick={() => setStep(step + 1)} className="ml-auto">
                Next
              </Button>
            )}
            {step === 4 && (
              <Button className="ml-auto">Confirm & Pay</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

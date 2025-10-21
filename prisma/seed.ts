import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create admin user
  const adminPassword = await hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@salon.app' },
    update: {},
    create: {
      email: 'admin@salon.app',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
      phone: '+1234567890',
      marketingOptIn: true,
    },
  });

  console.log('Created admin user:', admin.email);

  // Create staff users
  const staff1Password = await hash('staff123', 10);
  const staff1User = await prisma.user.upsert({
    where: { email: 'sarah@salon.app' },
    update: {},
    create: {
      email: 'sarah@salon.app',
      name: 'Sarah Johnson',
      password: staff1Password,
      role: 'STAFF',
      phone: '+1234567891',
      marketingOptIn: true,
    },
  });

  const staff1 = await prisma.staff.upsert({
    where: { userId: staff1User.id },
    update: {},
    create: {
      userId: staff1User.id,
      displayName: 'Sarah J.',
      bio: 'Senior stylist with 10+ years of experience in color and cuts',
      skills: ['Haircuts', 'Color', 'Highlights', 'Balayage'],
      active: true,
    },
  });

  const staff2User = await prisma.user.upsert({
    where: { email: 'mike@salon.app' },
    update: {},
    create: {
      email: 'mike@salon.app',
      name: 'Mike Chen',
      password: staff1Password,
      role: 'STAFF',
      phone: '+1234567892',
      marketingOptIn: true,
    },
  });

  const staff2 = await prisma.staff.upsert({
    where: { userId: staff2User.id },
    update: {},
    create: {
      userId: staff2User.id,
      displayName: 'Mike C.',
      bio: 'Expert in modern cuts and styling',
      skills: ['Haircuts', 'Styling', 'Beard Trim'],
      active: true,
    },
  });

  console.log('Created staff members');

  // Create client users
  const clientPassword = await hash('client123', 10);
  const client1 = await prisma.user.upsert({
    where: { email: 'client1@example.com' },
    update: {},
    create: {
      email: 'client1@example.com',
      name: 'Jane Doe',
      password: clientPassword,
      role: 'CLIENT',
      phone: '+1234567893',
      marketingOptIn: true,
      squareCustomerId: 'mock-customer-001',
    },
  });

  const client2 = await prisma.user.upsert({
    where: { email: 'client2@example.com' },
    update: {},
    create: {
      email: 'client2@example.com',
      name: 'John Smith',
      password: clientPassword,
      role: 'CLIENT',
      phone: '+1234567894',
      marketingOptIn: true,
      squareCustomerId: 'mock-customer-002',
    },
  });

  console.log('Created client users');

  // Create services
  const services = await Promise.all([
    prisma.service.upsert({
      where: { id: 'service-1' },
      update: {},
      create: {
        id: 'service-1',
        name: 'Haircut & Style',
        description: 'Professional haircut with wash and style',
        durationMins: 60,
        basePriceCents: 6500,
        squareItemId: 'mock-item-001',
        active: true,
      },
    }),
    prisma.service.upsert({
      where: { id: 'service-2' },
      update: {},
      create: {
        id: 'service-2',
        name: 'Color Treatment',
        description: 'Full color service with toning',
        durationMins: 120,
        basePriceCents: 15000,
        squareItemId: 'mock-item-002',
        active: true,
      },
    }),
    prisma.service.upsert({
      where: { id: 'service-3' },
      update: {},
      create: {
        id: 'service-3',
        name: 'Blowout',
        description: 'Professional wash and blowout',
        durationMins: 45,
        basePriceCents: 4500,
        squareItemId: 'mock-item-003',
        active: true,
      },
    }),
    prisma.service.upsert({
      where: { id: 'service-4' },
      update: {},
      create: {
        id: 'service-4',
        name: 'Highlights',
        description: 'Partial or full highlights',
        durationMins: 150,
        basePriceCents: 18000,
        squareItemId: 'mock-item-004',
        active: true,
      },
    }),
  ]);

  console.log('Created services');

  // Create inventory items
  const inventoryItems = await Promise.all([
    prisma.inventoryItem.upsert({
      where: { sku: 'SHAMPOO-001' },
      update: {},
      create: {
        name: 'Professional Shampoo 16oz',
        description: 'Color-safe moisturizing shampoo',
        sku: 'SHAMPOO-001',
        costCents: 1200,
        priceCents: 2800,
        stockQty: 25,
        lowStockThreshold: 10,
        squareCatalogObjectId: 'mock-catalog-001',
        active: true,
      },
    }),
    prisma.inventoryItem.upsert({
      where: { sku: 'COND-001' },
      update: {},
      create: {
        name: 'Professional Conditioner 16oz',
        description: 'Deep conditioning treatment',
        sku: 'COND-001',
        costCents: 1300,
        priceCents: 3000,
        stockQty: 20,
        lowStockThreshold: 10,
        squareCatalogObjectId: 'mock-catalog-002',
        active: true,
      },
    }),
    prisma.inventoryItem.upsert({
      where: { sku: 'SERUM-001' },
      update: {},
      create: {
        name: 'Hair Serum',
        description: 'Smoothing and shine serum',
        sku: 'SERUM-001',
        costCents: 1800,
        priceCents: 4500,
        stockQty: 5, // Low stock to trigger alert
        lowStockThreshold: 8,
        squareCatalogObjectId: 'mock-catalog-003',
        active: true,
      },
    }),
  ]);

  console.log('Created inventory items');

  // Create bookings
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(14, 0, 0, 0);

  await prisma.booking.createMany({
    data: [
      {
        clientId: client1.id,
        staffId: staff1.id,
        serviceId: services[0].id,
        startAt: tomorrow,
        endAt: new Date(tomorrow.getTime() + 60 * 60 * 1000),
        status: 'CONFIRMED',
        squareAppointmentId: 'mock-appt-001',
      },
      {
        clientId: client2.id,
        staffId: staff2.id,
        serviceId: services[1].id,
        startAt: nextWeek,
        endAt: new Date(nextWeek.getTime() + 120 * 60 * 1000),
        status: 'CONFIRMED',
        squareAppointmentId: 'mock-appt-002',
      },
    ],
    skipDuplicates: true,
  });

  console.log('Created bookings');

  // Create membership plans
  const membershipPlan = await prisma.membershipPlan.upsert({
    where: { id: 'plan-1' },
    update: {},
    create: {
      id: 'plan-1',
      name: 'VIP Membership',
      description: 'Exclusive perks and discounts',
      monthlyPriceCents: 4900,
      perksJSON: {
        discountPercent: 15,
        priorityBooking: true,
        freeAddOns: ['Conditioning Treatment'],
      },
      squareSubscriptionPlanId: 'mock-plan-001',
      active: true,
    },
  });

  console.log('Created membership plan');

  // Create membership for client1
  const renewDate = new Date();
  renewDate.setMonth(renewDate.getMonth() + 1);

  await prisma.membership.upsert({
    where: { id: 'membership-1' },
    update: {},
    create: {
      id: 'membership-1',
      clientId: client1.id,
      planId: membershipPlan.id,
      status: 'ACTIVE',
      renewsAt: renewDate,
      squareSubscriptionId: 'mock-subscription-001',
    },
  });

  console.log('Created membership');

  // Create loyalty ledger entries
  await prisma.loyaltyLedger.createMany({
    data: [
      {
        clientId: client1.id,
        points: 50,
        delta: 50,
        source: 'BONUS',
        notes: 'Welcome bonus',
      },
      {
        clientId: client1.id,
        points: 115,
        delta: 65,
        source: 'PURCHASE',
        refId: 'order-001',
        notes: 'Points from haircut service',
      },
      {
        clientId: client2.id,
        points: 50,
        delta: 50,
        source: 'BONUS',
        notes: 'Welcome bonus',
      },
    ],
    skipDuplicates: true,
  });

  console.log('Created loyalty ledger entries');

  // Create sample orders
  await prisma.order.createMany({
    data: [
      {
        id: 'order-001',
        clientId: client1.id,
        totalCents: 6500,
        status: 'COMPLETED',
        paymentRef: 'mock-payment-001',
        lineItems: [
          {
            itemId: services[0].id,
            name: services[0].name,
            qty: 1,
            priceCents: 6500,
          },
        ],
        squarePaymentId: 'mock-payment-001',
        paidAt: new Date(),
      },
      {
        id: 'order-002',
        clientId: client2.id,
        totalCents: 7300,
        status: 'COMPLETED',
        paymentRef: 'mock-payment-002',
        lineItems: [
          {
            itemId: services[0].id,
            name: services[0].name,
            qty: 1,
            priceCents: 4500,
          },
          {
            itemId: inventoryItems[0].id,
            name: inventoryItems[0].name,
            qty: 1,
            priceCents: 2800,
          },
        ],
        squarePaymentId: 'mock-payment-002',
        paidAt: new Date(),
      },
    ],
    skipDuplicates: true,
  });

  console.log('Created orders');

  // Create automation rules
  await prisma.automation.createMany({
    data: [
      {
        name: 'Winback 60-day inactive',
        description: 'Send offer to clients who haven\'t visited in 60 days',
        trigger: 'LAST_VISIT_DAYS',
        conditionJSON: { days: 60 },
        actionJSON: {
          type: 'EMAIL',
          template: 'winback-offer',
          subject: 'We miss you! 20% off your next visit',
        },
        active: true,
      },
      {
        name: 'Low stock alert',
        description: 'Notify admin when inventory is low',
        trigger: 'LOW_STOCK',
        conditionJSON: {},
        actionJSON: {
          type: 'EMAIL',
          template: 'low-stock-alert',
        },
        active: true,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Created automations');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

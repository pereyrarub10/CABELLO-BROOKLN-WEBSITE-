# Salon Management System

A production-ready web application for barbershop/salon businesses with comprehensive features including online booking, inventory management, POS, analytics, marketing automation, memberships, and loyalty rewards.

## Features

### Core Features

- **Online Booking**: Real-time appointment scheduling with Square Appointments integration
- **Inventory Management**: Product catalog, stock tracking, and low-stock alerts
- **Point of Sale (POS)**: Integrated payment processing via Square
- **Reports & Analytics**: Revenue tracking, service analytics, and customer insights
- **Marketing Automation**: Email/SMS campaigns, winback flows, and audience segmentation
- **Memberships**: Subscription plans with exclusive perks and benefits
- **Loyalty Rewards**: Points-based rewards system with automatic accrual and redemption

### Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Authentication**: Auth.js (NextAuth) with email/password + Google OAuth
- **Database**: PostgreSQL with Prisma ORM
- **Job Queue**: Inngest for background jobs and automation workflows
- **External Services**:
  - Square API (Appointments, Payments, Catalog, Loyalty, Subscriptions)
  - Resend (Email delivery)
  - Twilio (SMS notifications)
- **Testing**: Playwright (E2E), Vitest + React Testing Library (Unit)
- **Deployment**: Docker, Vercel

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- PostgreSQL database (or Neon serverless Postgres)
- Square sandbox account
- (Optional) Resend API key for emails
- (Optional) Twilio account for SMS

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd salon-management-system
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.example` to `.env` and fill in your credentials:

   ```bash
   cp .env.example .env
   ```

   Required variables:
   - `DATABASE_URL`: PostgreSQL connection string
   - `NEXTAUTH_SECRET`: Random 32+ character string
   - `NEXTAUTH_URL`: Your app URL (http://localhost:3000 for dev)
   - `SQUARE_ACCESS_TOKEN`: Square API access token
   - `SQUARE_LOCATION_ID`: Square location ID

   Optional (for production):
   - `RESEND_API_KEY`: For email delivery
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`: For SMS
   - `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY`: For background jobs

4. **Initialize the database**

   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Mock Mode (Development without Square API)

Set `MOCK_SQUARE=true` in your `.env` file to run the app without actual Square API calls. This is perfect for local development and testing.

## Database Schema

The application uses Prisma with PostgreSQL. Key models include:

- **User**: Authentication and user profiles (Admin, Staff, Client roles)
- **Service**: Available salon services
- **Staff**: Staff members with skills and availability
- **Booking**: Appointment bookings linked to Square
- **InventoryItem**: Products and supplies
- **Order**: Purchase orders and transactions
- **MembershipPlan** & **Membership**: Subscription-based memberships
- **LoyaltyLedger**: Points tracking and redemption
- **Automation**: Marketing automation rules
- **Campaign**: Email/SMS marketing campaigns

Run `npm run prisma:studio` to explore the database visually.

## Default Users (After Seed)

- **Admin**: admin@salon.app / admin123
- **Staff**: sarah@salon.app / staff123, mike@salon.app / staff123
- **Client**: client1@example.com / client123, client2@example.com / client123

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── booking/       # Booking operations
│   │   ├── loyalty/       # Loyalty points
│   │   ├── square/        # Square webhooks
│   │   └── inngest/       # Job queue endpoints
│   ├── admin/             # Admin dashboard pages
│   ├── portal/            # Client portal
│   ├── booking/           # Public booking flow
│   └── page.tsx           # Homepage
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── booking/          # Booking-specific components
│   └── admin/            # Admin components
├── lib/                   # Utility libraries
│   ├── square/           # Square API integration
│   ├── inngest/          # Job queue functions
│   ├── email/            # Email utilities
│   └── sms/              # SMS utilities
├── prisma/               # Database schema and migrations
├── tests/                # Test files
└── public/               # Static assets
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript compiler check
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run E2E tests with Playwright
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio
- `npm run prisma:seed` - Seed database with sample data

## API Routes

### Booking

- `POST /api/booking/create` - Create new booking
- `POST /api/booking/cancel` - Cancel existing booking
- `POST /api/booking/reschedule` - Reschedule booking

### Loyalty

- `GET /api/loyalty/balance` - Get user's loyalty points
- `POST /api/loyalty/accrue` - Add loyalty points (admin)
- `POST /api/loyalty/redeem` - Redeem points for credit

### Webhooks

- `POST /api/square/webhooks` - Square webhook handler (appointments, payments, subscriptions)

### Jobs

- `GET/POST /api/inngest` - Inngest job queue endpoint

## Square Integration

The app integrates with Square for:

- **Appointments**: Real-time booking and availability
- **Payments**: POS and online checkout
- **Catalog**: Product and service inventory
- **Customers**: Customer profiles sync
- **Loyalty**: Points accrual and redemption
- **Subscriptions**: Membership billing

Square serves as the single source of truth, with Postgres mirroring key data for app functionality.

## Automation Workflows

Built-in automation via Inngest:

- **24h Booking Reminder**: Email/SMS reminder 24 hours before appointment
- **2h Booking Reminder**: SMS reminder 2 hours before
- **Winback Campaign**: Re-engage clients inactive for 60+ days
- **Low Stock Alerts**: Notify admins when inventory is low

## Testing

### Unit Tests

```bash
npm run test
```

### E2E Tests

```bash
# Run headless
npm run test:e2e

# Run with UI
npm run test:e2e:ui
```

## Deployment

### Docker

```bash
docker build -t salon-app .
docker run -p 3000:3000 --env-file .env salon-app
```

### Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

The app will automatically run migrations and generate Prisma client during build.

## Environment Variables Reference

See `.env.example` for a complete list of required and optional environment variables.

### Essential

- `DATABASE_URL` - PostgreSQL connection
- `NEXTAUTH_SECRET` - Auth encryption key
- `SQUARE_ACCESS_TOKEN` - Square API token
- `SQUARE_LOCATION_ID` - Square location

### Optional

- `MOCK_SQUARE` - Use mock Square API (development)
- `RESEND_API_KEY` - Email delivery
- `TWILIO_*` - SMS notifications
- `GOOGLE_CLIENT_ID/SECRET` - Google OAuth
- `INNGEST_*` - Background jobs

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

MIT

## Support

For issues and questions, please open a GitHub issue or contact support@salon.app.

import { Client, Environment } from 'square';

const isMockMode = process.env.MOCK_SQUARE === 'true';

export const squareClient = isMockMode
  ? null
  : new Client({
      accessToken: process.env.SQUARE_ACCESS_TOKEN!,
      environment:
        process.env.SQUARE_ENVIRONMENT === 'production'
          ? Environment.Production
          : Environment.Sandbox,
    });

export const squareLocationId = process.env.SQUARE_LOCATION_ID!;

// Mock implementations for development without Square API
export const mockSquare = {
  async createAppointment(data: any) {
    return {
      appointment: {
        id: `mock-appt-${Date.now()}`,
        locationId: squareLocationId,
        ...data,
      },
    };
  },
  async getAppointment(appointmentId: string) {
    return {
      appointment: {
        id: appointmentId,
        locationId: squareLocationId,
      },
    };
  },
  async updateAppointment(appointmentId: string, data: any) {
    return {
      appointment: {
        id: appointmentId,
        ...data,
      },
    };
  },
  async cancelAppointment(appointmentId: string) {
    return {
      appointment: {
        id: appointmentId,
        status: 'CANCELLED',
      },
    };
  },
  async createCustomer(data: any) {
    return {
      customer: {
        id: `mock-customer-${Date.now()}`,
        ...data,
      },
    };
  },
  async createPayment(data: any) {
    return {
      payment: {
        id: `mock-payment-${Date.now()}`,
        status: 'COMPLETED',
        ...data,
      },
    };
  },
  async accrueLoyaltyPoints(customerId: string, points: number) {
    return {
      event: {
        id: `mock-loyalty-${Date.now()}`,
        loyaltyAccountId: customerId,
        points,
      },
    };
  },
  async redeemLoyaltyPoints(customerId: string, points: number) {
    return {
      event: {
        id: `mock-redemption-${Date.now()}`,
        loyaltyAccountId: customerId,
        points: -points,
      },
    };
  },
};

export function getSquareApi() {
  if (isMockMode) {
    return mockSquare;
  }
  if (!squareClient) {
    throw new Error('Square client not initialized');
  }
  return {
    bookingsApi: squareClient.bookingsApi,
    customersApi: squareClient.customersApi,
    paymentsApi: squareClient.paymentsApi,
    catalogApi: squareClient.catalogApi,
    inventoryApi: squareClient.inventoryApi,
    loyaltyApi: squareClient.loyaltyApi,
    subscriptionsApi: squareClient.subscriptionsApi,
  };
}

export interface CreatePaymentIntentResult {
  providerPaymentId: string; // the provider's own id for this payment attempt (e.g. Stripe's PaymentIntent id)
  clientSecret: string;      // handed to the frontend so it can securely collect card details and confirm payment
}

export type PaymentEventType = 'payment_succeeded' | 'payment_failed' | 'unhandled';

export interface PaymentWebhookEvent {
  type: PaymentEventType;
  providerPaymentId: string;
}

// One interface every payment provider implements, so swapping Stripe for a real
// high-risk processor later only means writing a new class here - nothing else
// in the app (the service, the controller, the frontend contract) needs to change.
export interface PaymentProvider {
  // amount is in the smallest currency unit (cents for CAD/USD)
  createPaymentIntent(
    amount: number,
    currency: string,
    metadata: Record<string, string>,
  ): Promise<CreatePaymentIntentResult>;

  // Verifies the webhook came from the real provider (signature check) and normalizes
  // it to a provider-agnostic shape - callers never see Stripe's own event types.
  parseWebhookEvent(payload: Buffer, signature: string): PaymentWebhookEvent;
}
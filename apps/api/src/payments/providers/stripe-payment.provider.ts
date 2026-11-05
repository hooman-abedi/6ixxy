import { Injectable } from '@nestjs/common';
import Stripe = require('stripe');
import { CreatePaymentIntentResult, PaymentProvider, PaymentWebhookEvent } from '../payment-provider.interface';

@Injectable()
export class StripePaymentProvider implements PaymentProvider {
  private stripe: Stripe;

  constructor() {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not set. Add your Stripe test secret key to apps/api/.env.');
    }
    this.stripe = new Stripe(secretKey);
  }

  async createPaymentIntent(
    amount: number,
    currency: string,
    metadata: Record<string, string>,
  ): Promise<CreatePaymentIntentResult> {
    const intent = await this.stripe.paymentIntents.create({
      amount,
      currency,
      metadata,
      automatic_payment_methods: { enabled: true },
    });

    if (!intent.client_secret) {
      throw new Error('Stripe did not return a client secret for this payment intent');
    }

    return { providerPaymentId: intent.id, clientSecret: intent.client_secret };
  }

  parseWebhookEvent(payload: Buffer, signature: string): PaymentWebhookEvent {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET is not set. Add it to apps/api/.env.');
    }

    // constructEvent throws if the signature doesn't match - that's what proves this
    // request really came from Stripe and wasn't forged by someone hitting this URL directly.
    const event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);

    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object as Stripe.PaymentIntent;
      return { type: 'payment_succeeded', providerPaymentId: intent.id };
    }
    if (event.type === 'payment_intent.payment_failed') {
      const intent = event.data.object as Stripe.PaymentIntent;
      return { type: 'payment_failed', providerPaymentId: intent.id };
    }
    return { type: 'unhandled', providerPaymentId: '' };
  }
}
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CouponsService } from '../coupons/coupons.service';
import { StripePaymentProvider } from './providers/stripe-payment.provider';
import { CreateOrderDto } from '../orders/dto/create-order.dto';
import { generateOrderNumber } from '../orders/orders.service';

const CURRENCY = 'cad';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private couponsService: CouponsService,
    private stripeProvider: StripePaymentProvider,
  ) {}

  async createIntent(userId: string, dto: CreateOrderDto) {
    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({ where: { id: { in: productIds } } });

    const lineItems = dto.items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product || !product.isActive) {
        throw new BadRequestException(`Product ${item.productId} is not available`);
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Not enough stock for "${product.name}" (only ${product.stock} left)`,
        );
      }
      const lineTotal = Number(product.price) * item.quantity;
      return { product, quantity: item.quantity, unitPrice: product.price, lineTotal };
    });

    const subtotal = Math.round(lineItems.reduce((sum, li) => sum + li.lineTotal, 0) * 100) / 100;

    // Validate coupons now (fail fast with a clear error) and tie them to this order so
    // they can't be used twice across two checkout attempts - but don't mark them
    // redeemed yet. That only happens once payment is actually confirmed (webhook, next).
    let discountPercent = 0;
    if (dto.couponCodes?.length) {
      for (const code of dto.couponCodes) {
        const coupon = await this.couponsService.validateCoupon(code, userId);
        discountPercent += Number(coupon.percentOff);
      }
    }

    const discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
    const total = Math.max(subtotal - discountAmount, 0);

    // Stock is intentionally NOT decremented here - only once payment succeeds, so an
    // abandoned checkout never holds real inventory hostage.
    const order = await this.prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        subtotal,
        discountAmount,
        total,
        paymentStatus: 'PENDING',
        items: {
          create: lineItems.map((li) => ({
            productId: li.product.id,
            quantity: li.quantity,
            unitPrice: li.unitPrice,
            lineTotal: li.lineTotal,
          })),
        },
      },
    });

    if (dto.couponCodes?.length) {
      await this.prisma.coupon.updateMany({
        where: { code: { in: dto.couponCodes }, userId },
        data: { orderId: order.id },
      });
    }

    const amountInCents = Math.round(total * 100);
    const { providerPaymentId, clientSecret } = await this.stripeProvider.createPaymentIntent(
      amountInCents,
      CURRENCY,
      { orderId: order.id, orderNumber: order.orderNumber },
    );

    await this.prisma.order.update({
      where: { id: order.id },
      data: { paymentIntentId: providerPaymentId },
    });

    return { orderId: order.id, clientSecret };
  }

  async handleWebhookEvent(payload: Buffer, signature: string): Promise<void> {
    const event = this.stripeProvider.parseWebhookEvent(payload, signature);

    if (event.type === 'payment_succeeded') {
      await this.finalizeOrder(event.providerPaymentId);
    } else if (event.type === 'payment_failed') {
      await this.prisma.order.updateMany({
        where: { paymentIntentId: event.providerPaymentId },
        data: { paymentStatus: 'FAILED' },
      });
    }
    // 'unhandled' event types (Stripe sends many we don't care about) are silently ignored
  }

  private async finalizeOrder(providerPaymentId: string): Promise<void> {
    const order = await this.prisma.order.findUnique({
      where: { paymentIntentId: providerPaymentId },
      include: { items: true },
    });

    if (!order) return; // unknown payment intent - nothing to finalize
    if (order.paymentStatus === 'PAID') return; // already finalized - Stripe can resend the same event, so this must be idempotent

    await this.prisma.$transaction([
      ...order.items.map((item) =>
        this.prisma.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        }),
      ),
      this.prisma.coupon.updateMany({
        where: { orderId: order.id },
        data: { isRedeemed: true },
      }),
      this.prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'PAID', paidAt: new Date() },
      }),
    ]);
  }
}

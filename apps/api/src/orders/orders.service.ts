import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, Prisma, Role } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CouponsService } from '../coupons/coupons.service';
import { CreateOrderDto } from './dto/create-order.dto';

export function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `6IXXY-${stamp}-${random}`;
}

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private couponsService: CouponsService,
  ) {}

  async create(userId: string, dto: CreateOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      const productIds = dto.items.map((i) => i.productId);
      const products = await tx.product.findMany({ where: { id: { in: productIds } } });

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

      // Validate and apply any coupons the customer chose to use (they can stack)
      let discountPercent = 0;
      const couponIdsToRedeem: string[] = [];
      if (dto.couponCodes?.length) {
        for (const code of dto.couponCodes) {
          const coupon = await this.couponsService.validateCoupon(code, userId);
          discountPercent += Number(coupon.percentOff);
          couponIdsToRedeem.push(coupon.id);
        }
      }

      const discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
      const total = Math.max(subtotal - discountAmount, 0);

      for (const li of lineItems) {
        await tx.product.update({
          where: { id: li.product.id },
          data: { stock: { decrement: li.quantity } },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId,
          subtotal,
          discountAmount,
          total,
          items: {
            create: lineItems.map((li) => ({
              productId: li.product.id,
              quantity: li.quantity,
              unitPrice: li.unitPrice,
              lineTotal: li.lineTotal,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      });

      if (couponIdsToRedeem.length) {
        const redeemData: Prisma.CouponUncheckedUpdateManyInput = {
          isRedeemed: true,
          orderId: order.id,
        };
        await tx.coupon.updateMany({
          where: { id: { in: couponIdsToRedeem } },
          data: redeemData,
        });
      }

      return order;
    });
  }

  findAllForUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: true } }, coupons: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAll() {
    return this.prisma.order.findMany({
      include: {
        items: { include: { product: true } },
        coupons: true,
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, requester?: { id: string; role: Role }) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, coupons: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (requester && requester.role !== 'OWNER' && order.userId !== requester.id) {
      throw new ForbiddenException('Not your order');
    }
    return order;
  }

  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.findOne(id);

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status },
    });

    // Only issue the next-purchase coupon the first time an order reaches COMPLETED
    if (status === 'COMPLETED' && order.status !== 'COMPLETED') {
      await this.couponsService.issueCouponForUser(order.userId);
    }

    return updated;
  }
}
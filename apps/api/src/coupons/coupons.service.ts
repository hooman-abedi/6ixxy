import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

function generateCouponCode(): string {
  return '6IXXY-' + crypto.randomBytes(4).toString('hex').toUpperCase();
}

@Injectable()
export class CouponsService {
  constructor(private prisma: PrismaService) {}

  // Called after an order is completed - gives the customer 5% off their next purchase.
  async issueCouponForUser(userId: string) {
    return this.prisma.coupon.create({
      data: {
        code: generateCouponCode(),
        percentOff: 5,
        userId,
      },
    });
  }

  // Looks up a coupon by code, making sure it belongs to this user and is still usable.
  async validateCoupon(code: string, userId: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { code } });

    if (!coupon || coupon.userId !== userId) {
      throw new NotFoundException('Coupon not found');
    }
    if (coupon.isRedeemed) {
      throw new NotFoundException('Coupon has already been used');
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      throw new NotFoundException('Coupon has expired');
    }

    return coupon;
  }

  findAllForUser(userId: string) {
    return this.prisma.coupon.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAll() {
    return this.prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, email: true, name: true } } },
    });
  }
}
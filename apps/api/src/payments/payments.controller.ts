import { Body, Controller, Headers, HttpCode, Post, RawBodyRequest, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
import { CreateOrderDto } from '../orders/dto/create-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('create-intent')
  @UseGuards(JwtAuthGuard)
  createIntent(@CurrentUser() user: User, @Body() dto: CreateOrderDto) {
    return this.paymentsService.createIntent(user.id, dto);
  }

  // Called by Stripe's servers, not a logged-in user - no JWT. Trust comes from the
  // signature check inside handleWebhookEvent instead, using the raw request bytes.
  @Post('webhook')
  @HttpCode(200)
  async webhook(@Req() req: RawBodyRequest<Request>, @Headers('stripe-signature') signature: string) {    await this.paymentsService.handleWebhookEvent(req.rawBody as Buffer, signature);
    return { received: true };
  }
}
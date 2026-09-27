import { Controller, Get, UseGuards } from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, User } from '@prisma/client';

@Controller('coupons')
@UseGuards(JwtAuthGuard)
export class CouponsController {
  constructor(private couponsService: CouponsService) {}

  @Get('mine')
  findMine(@CurrentUser() user: User) {
    return this.couponsService.findAllForUser(user.id);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Get()
  findAll() {
    return this.couponsService.findAll();
  }
}
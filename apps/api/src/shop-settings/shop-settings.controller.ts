import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ShopSettingsService } from './shop-settings.service';
import { UpdateShopSettingsDto } from './dto/update-shop-settings.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('shop-settings')
export class ShopSettingsController {
  constructor(private shopSettingsService: ShopSettingsService) {}

  @Get()
  get() {
    return this.shopSettingsService.get();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @Patch()
  update(@Body() dto: UpdateShopSettingsDto) {
    return this.shopSettingsService.update(dto);
  }
}
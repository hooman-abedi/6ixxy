import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateShopSettingsDto } from './dto/update-shop-settings.dto';

@Injectable()
export class ShopSettingsService {
  constructor(private prisma: PrismaService) {}

  async get() {
    const settings = await this.prisma.shopSettings.findUnique({ where: { id: 1 } });
    if (settings) return settings;
    // No row yet - create the default one so there's always something to return.
    return this.prisma.shopSettings.create({ data: { id: 1 } });
  }

  update(dto: UpdateShopSettingsDto) {
    return this.prisma.shopSettings.upsert({
      where: { id: 1 },
      create: { id: 1, ...dto },
      update: dto,
    });
  }
}
import { Module } from '@nestjs/common';
import { ShopSettingsService } from './shop-settings.service';
import { ShopSettingsController } from './shop-settings.controller';

@Module({
  providers: [ShopSettingsService],
  controllers: [ShopSettingsController],
})
export class ShopSettingsModule {}
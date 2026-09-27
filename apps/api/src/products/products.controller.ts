import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
  } from '@nestjs/common';
  import { ProductsService } from './products.service';
  import { CreateProductDto } from './dto/create-product.dto';
  import { UpdateProductDto } from './dto/update-product.dto';
  import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
  import { RolesGuard } from '../auth/guards/roles.guard';
  import { Roles } from '../auth/decorators/roles.decorator';
  import { Role } from '@prisma/client';
  
  @Controller('products')
  export class ProductsController {
    constructor(private productsService: ProductsService) {}
  
    @Get()
    findAll(@Query('categoryId') categoryId?: string, @Query('search') search?: string) {
      return this.productsService.findAll(categoryId, search);
    }
  
    @Get(':id')
    findOne(@Param('id') id: string) {
      return this.productsService.findOne(id);
    }
  
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Post()
    create(@Body() dto: CreateProductDto) {
      return this.productsService.create(dto);
    }
  
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
      return this.productsService.update(id, dto);
    }
  
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Delete(':id')
    remove(@Param('id') id: string) {
      return this.productsService.remove(id);
    }
  }
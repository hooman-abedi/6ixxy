import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    UseGuards,
  } from '@nestjs/common';
  import { CategoriesService } from './categories.service';
  import { CreateCategoryDto } from './dto/create-category.dto';
  import { UpdateCategoryDto } from './dto/update-category.dto';
  import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
  import { RolesGuard } from '../auth/guards/roles.guard';
  import { Roles } from '../auth/decorators/roles.decorator';
  import { Role } from '@prisma/client';
  
  @Controller('categories')
  export class CategoriesController {
    constructor(private categoriesService: CategoriesService) {}
  
    @Get()
    findAll() {
      return this.categoriesService.findAll();
    }
  
    @Get(':id')
    findOne(@Param('id') id: string) {
      return this.categoriesService.findOne(id);
    }
  
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Post()
    create(@Body() dto: CreateCategoryDto) {
      return this.categoriesService.create(dto);
    }
  
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
      return this.categoriesService.update(id, dto);
    }
  
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Delete(':id')
    remove(@Param('id') id: string) {
      return this.categoriesService.remove(id);
    }
  }
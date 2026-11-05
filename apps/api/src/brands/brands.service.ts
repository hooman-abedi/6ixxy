import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

@Injectable()
export class BrandsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateBrandDto) {
    const slug = slugify(dto.name);
    const existing = await this.prisma.brand.findUnique({ where: { slug } });
    if (existing) {
      throw new ConflictException('A brand with a similar name already exists');
    }
    return this.prisma.brand.create({
      data: {
        name: dto.name,
        description: dto.description,
        logoUrl: dto.logoUrl,
        slug,
        categories: dto.categoryIds?.length
          ? { connect: dto.categoryIds.map((id) => ({ id })) }
          : undefined,
      },
      include: { categories: true },
    });
  }

  // When categoryId is given, only returns brands explicitly tagged into
  // that category by the admin - this is what powers the homepage's
  // "pick a category, see its brands" drill-down.
  findAll(categoryId?: string) {
    return this.prisma.brand.findMany({
      where: categoryId ? { categories: { some: { id: categoryId } } } : undefined,
      include: { categories: true },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(idOrSlug: string) {
    const brand = await this.prisma.brand.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      include: { categories: true },
    });
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
    return brand;
  }

  async update(id: string, dto: UpdateBrandDto) {
    await this.findOne(id);
    const { categoryIds, ...rest } = dto;
    const data: any = { ...rest };
    if (dto.name) {
      data.slug = slugify(dto.name);
    }
    if (categoryIds !== undefined) {
      data.categories = { set: categoryIds.map((id) => ({ id })) };
    }
    return this.prisma.brand.update({ where: { id }, data, include: { categories: true } });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.brand.delete({ where: { id } });
  }
}
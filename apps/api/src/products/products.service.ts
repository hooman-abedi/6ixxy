import { Injectable, NotFoundException } from '@nestjs/common';
import { IceType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { UploadsService } from '../uploads/uploads.service';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

interface FindAllOptions {
  categoryId?: string;
  search?: string;
  brand?: string[];
  flavor?: string[];
  iceType?: IceType[];
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private uploadsService: UploadsService,
  ) {}

  async create(dto: CreateProductDto) {
    const slug = await this.uniqueSlug(dto.name);
    return this.prisma.product.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        price: dto.price,
        stock: dto.stock ?? 0,
        categoryId: dto.categoryId,
        isActive: dto.isActive ?? true,
        brandId: dto.brandId,
        flavor: dto.flavor,
        iceType: dto.iceType,
        nicotineStrengthMg: dto.nicotineStrengthMg,
        puffCount: dto.puffCount,
      },
      include: { category: true, brand: true, images: true },
    });
  }

  findAll(options: FindAllOptions = {}) {
    const { categoryId, search, brand, flavor, iceType, minPrice, maxPrice, inStock } = options;
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        ...(categoryId ? { categoryId } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(brand?.length ? { brand: { name: { in: brand } } } : {}),
        ...(flavor?.length ? { flavor: { in: flavor } } : {}),
        ...(iceType?.length ? { iceType: { in: iceType } } : {}),
        ...(minPrice !== undefined || maxPrice !== undefined
          ? {
              price: {
                ...(minPrice !== undefined ? { gte: minPrice } : {}),
                ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
              },
            }
          : {}),
        ...(inStock ? { stock: { gt: 0 } } : {}),
      },
      include: { category: true, brand: true, images: true },
      orderBy: { createdAt: 'desc' },
    });
  }

    // Owner-only: every product regardless of isActive, for the admin list.
  findAllForAdmin() {
    return this.prisma.product.findMany({
      include: { category: true, brand: true, images: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Powers the filter sidebar: what brands/flavors/price range actually exist
  // right now (optionally scoped to one category), so the UI never offers a
  // filter option with zero matching products.
  async getFilterOptions(categoryId?: string) {
    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(categoryId ? { categoryId } : {}),
    };

    const [products, priceAgg] = await Promise.all([
      this.prisma.product.findMany({
        where,
        select: { brand: { select: { name: true } }, flavor: true, iceType: true },
      }),
      this.prisma.product.aggregate({ where, _min: { price: true }, _max: { price: true } }),
    ]);

    const brands = Array.from(
      new Set(products.map((p) => p.brand?.name).filter((b): b is string => !!b)),
    ).sort();
    const flavors = Array.from(
      new Set(products.map((p) => p.flavor).filter((f): f is string => !!f)),
    ).sort();
    const iceTypes = Array.from(
      new Set(products.map((p) => p.iceType).filter((t): t is IceType => !!t)),
    ).sort();

return {
      brands,
      flavors,
      iceTypes,
      priceRange: {
        min: priceAgg._min.price ? Number(priceAgg._min.price) : 0,
        max: priceAgg._max.price ? Number(priceAgg._max.price) : 0,
      },
    };
  }

  async findOne(idOrSlug: string) {
    const product = await this.prisma.product.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      include: { category: true, brand: true, images: true, reviews: true },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findOne(id);
    const data: any = { ...dto };
    if (dto.name) {
      data.slug = await this.uniqueSlug(dto.name, id);
    }
    return this.prisma.product.update({
      where: { id },
      data,
      include: { category: true, brand: true, images: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.product.delete({ where: { id } });
  }

  private async uniqueSlug(name: string, ignoreId?: string): Promise<string> {
    const base = slugify(name);
    let slug = base;
    let counter = 1;
    while (
      await this.prisma.product.findFirst({
        where: { slug, ...(ignoreId ? { NOT: { id: ignoreId } } : {}) },
      })
    ) {
      slug = `${base}-${++counter}`;
    }
    return slug;
  }

  async addImage(productId: string, file: Express.Multer.File) {
    await this.findOne(productId);
    const url = await this.uploadsService.uploadProductImage(file);
    const position = await this.prisma.productImage.count({ where: { productId } });
    return this.prisma.productImage.create({ data: { productId, url, position } });
  }

  async removeImage(productId: string, imageId: string) {
    const image = await this.prisma.productImage.findUnique({ where: { id: imageId } });
    if (!image || image.productId !== productId) {
      throw new NotFoundException('Image not found');
    }
    await this.uploadsService.deleteByUrl(image.url);
    return this.prisma.productImage.delete({ where: { id: imageId } });
  }
}
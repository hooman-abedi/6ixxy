import { Injectable, NotFoundException } from '@nestjs/common';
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
      },
    });
  }

  findAll(categoryId?: string, search?: string) {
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
      },
      include: { category: true, images: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, images: true, reviews: true },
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
    return this.prisma.product.update({ where: { id }, data });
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
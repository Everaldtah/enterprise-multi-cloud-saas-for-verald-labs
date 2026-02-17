import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { prisma } from '@veraldlabs/database';
import { ProductDto, PaginatedResponse } from '@veraldlabs/common';
import { calculatePagination } from '@veraldlabs/common';
import { ProductStatus, ProductVisibility } from '@veraldlabs/common';

@Injectable()
export class ProductsService {
  async findAll(
    organizationId?: string,
    page = 1,
    pageSize = 20
  ): Promise<PaginatedResponse<ProductDto>> {
    const skip = (page - 1) * pageSize;

    const where = organizationId
      ? { organizationId }
      : {
          OR: [
            { visibility: ProductVisibility.PUBLIC },
            { visibility: ProductVisibility.UNLISTED },
          ],
        };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      data: products as ProductDto[],
      meta: calculatePagination(total, page, pageSize),
    };
  }

  async findBySlug(slug: string): Promise<ProductDto> {
    const product = await prisma.product.findUnique({
      where: { slug },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product as ProductDto;
  }

  async create(
    organizationId: string,
    userId: string,
    data: {
      name: string;
      description?: string;
      longDescription?: string;
      price?: number;
      category?: string;
      tags?: string[];
    }
  ): Promise<ProductDto> {
    const slug = `${data.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        longDescription: data.longDescription,
        price: data.price,
        category: data.category,
        tags: data.tags || [],
        status: ProductStatus.DRAFT,
        visibility: ProductVisibility.PRIVATE,
        organizationId,
      },
    });

    return product as ProductDto;
  }

  async update(
    id: string,
    organizationId: string,
    data: Partial<{
      name: string;
      description: string;
      longDescription: string;
      price: number;
      category: string;
      tags: string[];
      status: ProductStatus;
      visibility: ProductVisibility;
    }>
  ): Promise<ProductDto> {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.organizationId !== organizationId) {
      throw new ForbiddenException('Access denied');
    }

    const updated = await prisma.product.update({
      where: { id },
      data,
    });

    return updated as ProductDto;
  }

  async delete(id: string, organizationId: string): Promise<void> {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product || product.organizationId !== organizationId) {
      throw new ForbiddenException('Access denied');
    }

    await prisma.product.delete({
      where: { id },
    });
  }
}

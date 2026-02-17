import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentOrganization } from '../../common/decorators/current-organization.decorator';
import { OrganizationDto } from '@veraldlabs/common';
import { ProductStatus } from '@veraldlabs/common';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  async findAll(
    @Query('organizationId') organizationId?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number
  ) {
    return this.productsService.findAll(
      organizationId,
      page || 1,
      pageSize || 20
    );
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get product by slug' })
  async findBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  async findOne(@Param('id') id: string) {
    return this.productsService.findBySlug(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create new product' })
  async create(
    @CurrentOrganization() organization: OrganizationDto,
    @Body()
    data: {
      name: string;
      description?: string;
      longDescription?: string;
      price?: number;
      category?: string;
      tags?: string[];
    }
  ) {
    return this.productsService.create(organization.id, '', data);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update product' })
  async update(
    @Param('id') id: string,
    @CurrentOrganization() organization: OrganizationDto,
    @Body() data: any
  ) {
    return this.productsService.update(id, organization.id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Delete product' })
  async delete(
    @Param('id') id: string,
    @CurrentOrganization() organization: OrganizationDto
  ) {
    return this.productsService.delete(id, organization.id);
  }
}

import { IsOptional, IsInt, Min, Max, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDefaults } from '@veraldlabs/common';

/**
 * Pagination query DTO
 *
 * Usage:
 * ```typescript
 * @Get()
 * findAll(@Query() query: PaginationDto) {
 *   const { page, pageSize, sort, order } = query;
 * }
 * ```
 */
export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = PaginationDefaults.DEFAULT_PAGE;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(PaginationDefaults.MAX_PAGE_SIZE)
  pageSize?: number = PaginationDefaults.DEFAULT_PAGE_SIZE;

  @IsOptional()
  @IsString()
  sort?: string = 'createdAt';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc' = 'desc';
}

import { IsString } from 'class-validator';

import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsageService } from './usage.service';
import { ApiKeyAuthGuard } from '../../common/guards/api-key.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentOrganization } from '../../common/decorators/current-organization.decorator';
import { OrganizationDto } from '@veraldlabs/common';

@ApiTags('usage')
@Controller('usage')
export class UsageController {
  constructor(private readonly usageService: UsageService) {}

  @Get()
  @UseGuards(JwtAuthGuard, ApiKeyAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get usage metrics' })
  async getMetrics(
    @CurrentOrganization() organization: OrganizationDto,
    @Query('metric') metric?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return this.usageService.getMetrics(
      organization.id,
      metric,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined
    );
  }

  @Get('summary')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get usage summary' })
  async getSummary(@CurrentOrganization() organization: OrganizationDto) {
    return this.usageService.getSummary(organization.id);
  }

  @Post()
  @UseGuards(ApiKeyAuthGuard)
  @ApiOperation({ summary: 'Log usage metric (internal)' })
  async logMetric(
    @CurrentOrganization() organization: OrganizationDto,
    @Body() data: { metric: string; value: number; metadata?: Record<string, any> }
  ) {
    await this.usageService.logMetric({
      organizationId: organization.id,
      ...data,
    });
    return { success: true };
  }
}

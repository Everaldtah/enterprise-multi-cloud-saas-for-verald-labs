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
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserDto } from '@veraldlabs/common';
import { MembershipRole } from '@veraldlabs/common';

@ApiTags('organizations')
@Controller('organizations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all user organizations' })
  async findAll(
    @CurrentUser() user: UserDto,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number
  ) {
    return this.organizationsService.findAll(
      user.id,
      page || 1,
      pageSize || 20
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get organization by ID' })
  async findOne(@Param('id') id: string, @CurrentUser() user: UserDto) {
    return this.organizationsService.findById(id, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new organization' })
  async create(
    @CurrentUser() user: UserDto,
    @Body()
    data: {
      name: string;
      description?: string;
    }
  ) {
    return this.organizationsService.create(user.id, data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update organization' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: UserDto,
    @Body() data: { name?: string; description?: string; logo?: string }
  ) {
    return this.organizationsService.update(id, user.id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete organization' })
  async delete(@Param('id') id: string, @CurrentUser() user: UserDto) {
    return this.organizationsService.delete(id, user.id);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get organization members' })
  async getMembers(@Param('id') id: string) {
    return this.organizationsService.getMembers(id);
  }

  @Delete(':id/members/:memberId')
  @ApiOperation({ summary: 'Remove member from organization' })
  async removeMember(
    @Param('id') id: string,
    @Param('memberId') memberId: string,
    @CurrentUser() user: UserDto
  ) {
    return this.organizationsService.removeMember(id, user.id, memberId);
  }

  @Patch(':id/members/:memberId/role')
  @ApiOperation({ summary: 'Update member role' })
  async updateMemberRole(
    @Param('id') id: string,
    @Param('memberId') memberId: string,
    @CurrentUser() user: UserDto,
    @Body('role') role: MembershipRole
  ) {
    return this.organizationsService.updateMemberRole(id, user.id, memberId, role);
  }
}

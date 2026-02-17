import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ContactService } from './contact.service';
import { Public } from '../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserDto } from '@veraldlabs/common';

@ApiTags('contact')
@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Submit contact form' })
  async submit(@Body() data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) {
    return this.contactService.create(data);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get all contact messages (admin)' })
  async findAll(
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number
  ) {
    return this.contactService.findAll(page || 1, pageSize || 20);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update message status (admin)' })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'SPAM'
  ) {
    return this.contactService.updateStatus(id, status);
  }
}

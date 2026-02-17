import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController()
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'API root endpoint' })
  root() {
    return {
      name: 'VeraldLabs API',
      version: '1.0.0',
      status: 'operational',
      timestamp: new Date().toISOString(),
    };
  }
}

import { Controller, Get } from '@nestjs/common';
import { ExternalApiService, CatFact } from './external-api.service';

@Controller('external-api')
export class ExternalApiController {
  constructor(private readonly externalApiService: ExternalApiService) {}

  @Get('cat-fact')
  async getCatFact(): Promise<CatFact> {
    return this.externalApiService.getCatFact();
  }

  @Get('health')
  getHealth(): { status: string; message: string } {
    return {
      status: 'ok',
      message: 'External API service is running',
    };
  }
}
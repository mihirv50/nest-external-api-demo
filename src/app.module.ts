import { Module } from '@nestjs/common';
import { ExternalApiModule } from './external-api/external-api.module';

@Module({
  imports: [ExternalApiModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
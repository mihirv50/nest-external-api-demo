import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface CatFact {
  fact: string;
  length: number;
}

@Injectable()
export class ExternalApiService {
  private readonly apiUrl = 'https://catfact.ninja/fact';

  constructor(private readonly httpService: HttpService) {}

  async getCatFact(): Promise<CatFact> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<CatFact>(this.apiUrl)
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        'Failed to fetch cat fact from external API',
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }
}
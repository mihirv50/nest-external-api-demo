import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { ExternalApiService } from '../src/external-api/external-api.service';

describe('External API E2E', () => {
  let app: INestApplication;

  const mockService = {
    getCatFact: jest.fn().mockResolvedValue({ fact: 'E2E mock cat fact' }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ExternalApiService)
      .useValue(mockService)
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  it('/external/cat-fact (GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/external/cat-fact')
      .expect(200);

    expect(res.body.fact).toBe('E2E mock cat fact');
  });

  afterAll(async () => {
    await app.close();
  });
});

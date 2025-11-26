import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { ExternalApiService } from './external-api.service';
import { HttpException, HttpStatus } from '@nestjs/common';
import { AxiosResponse } from 'axios';

describe('ExternalApiService', () => {
  let service: ExternalApiService;
  let httpService: HttpService;

  // Mock HttpService - this is our mock for the third-party API
  const mockHttpService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExternalApiService,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
      ],
    }).compile();

    service = module.get<ExternalApiService>(ExternalApiService);
    httpService = module.get<HttpService>(HttpService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getCatFact', () => {
    it('should return a cat fact successfully from mocked API', async () => {
      // Mock data that simulates the third-party API response
      const mockCatFact = {
        fact: 'Cats sleep 16 to 18 hours per day.',
        length: 38,
      };

      const mockResponse: AxiosResponse = {
        data: mockCatFact,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      // Mock the HTTP call - instead of calling real API, it returns our mock data
      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await service.getCatFact();

      // Verify the mock was called correctly
      expect(result).toEqual(mockCatFact);
      expect(httpService.get).toHaveBeenCalledWith('https://catfact.ninja/fact');
      expect(httpService.get).toHaveBeenCalledTimes(1);
    });

    it('should return different cat fact on subsequent calls', async () => {
      const mockCatFact = {
        fact: 'Cats have 32 muscles in each ear.',
        length: 35,
      };

      const mockResponse: AxiosResponse = {
        data: mockCatFact,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      mockHttpService.get.mockReturnValue(of(mockResponse));

      const result = await service.getCatFact();

      expect(result).toEqual(mockCatFact);
      expect(result.fact).toBe('Cats have 32 muscles in each ear.');
    });

    it('should throw HttpException when external API fails', async () => {
      // Mock API failure
      mockHttpService.get.mockReturnValue(
        throwError(() => new Error('Network error'))
      );

      await expect(service.getCatFact()).rejects.toThrow(HttpException);
      await expect(service.getCatFact()).rejects.toThrow(
        'Failed to fetch cat fact from external API'
      );
    });

    it('should handle API timeout', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => new Error('Timeout'))
      );

      await expect(service.getCatFact()).rejects.toThrow(HttpException);
      
      const error = await service.getCatFact().catch(e => e);
      expect(error.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    });

    it('should handle multiple rapid calls', async () => {
      const mockFacts = [
        { fact: 'First fact', length: 10 },
        { fact: 'Second fact', length: 11 },
        { fact: 'Third fact', length: 10 },
      ];

      mockFacts.forEach((fact) => {
        const mockResponse: AxiosResponse = {
          data: fact,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        };
        mockHttpService.get.mockReturnValueOnce(of(mockResponse));
      });

      const results = await Promise.all([
        service.getCatFact(),
        service.getCatFact(),
        service.getCatFact(),
      ]);

      expect(results).toHaveLength(3);
      expect(httpService.get).toHaveBeenCalledTimes(3);
    });
  });
});
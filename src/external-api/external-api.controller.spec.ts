import { Test, TestingModule } from '@nestjs/testing';
import { ExternalApiController } from './external-api.controller';
import { ExternalApiService } from './external-api.service';

describe('ExternalApiController', () => {
  let controller: ExternalApiController;
  let service: ExternalApiService;

  // Mock ExternalApiService
  const mockExternalApiService = {
    getCatFact: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ExternalApiController],
      providers: [
        {
          provide: ExternalApiService,
          useValue: mockExternalApiService,
        },
      ],
    }).compile();

    controller = module.get<ExternalApiController>(ExternalApiController);
    service = module.get<ExternalApiService>(ExternalApiService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getCatFact', () => {
    it('should return a cat fact from mocked service', async () => {
      const mockFact = {
        fact: 'Cats can rotate their ears 180 degrees.',
        length: 40,
      };

      mockExternalApiService.getCatFact.mockResolvedValue(mockFact);

      const result = await controller.getCatFact();

      expect(result).toEqual(mockFact);
      expect(service.getCatFact).toHaveBeenCalledTimes(1);
    });

    it('should propagate errors from service', async () => {
      mockExternalApiService.getCatFact.mockRejectedValue(
        new Error('Service unavailable')
      );

      await expect(controller.getCatFact()).rejects.toThrow(
        'Service unavailable'
      );
    });
  });

  describe('getHealth', () => {
    it('should return health status', () => {
      const result = controller.getHealth();

      expect(result).toEqual({
        status: 'ok',
        message: 'External API service is running',
      });
    });
  });
});

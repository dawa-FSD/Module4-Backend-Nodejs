import { jest } from '@jest/globals';

jest.unstable_mockModule('@nestjs/throttler', () => ({
  SkipThrottle: () => () => undefined,
}));

const { Test } = await import('@nestjs/testing');
const { AppController } = await import('./app.controller.js');
const { AppService } = await import('./app.service.js');

describe('AppController', () => {
  let appController: InstanceType<typeof AppController>;

  beforeEach(async () => {
    const app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });

  describe('health', () => {
    it('should return service health information', () => {
      const result = appController.health();

      expect(result.ok).toBe(true);
      expect(result.service).toBe('addis-eats-api');
      expect(result.timestamp).toBeDefined();
    });
  });
});

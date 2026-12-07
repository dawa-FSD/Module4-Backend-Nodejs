import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(() => {
    const appService = new AppService();
    appController = new AppController(appService);
  });

  it('should return Hello World!', () => {
    expect(appController.getHello()).toBe('Hello World!');
  });

  it('should return healthy status', () => {
    const result = appController.health();
    expect(result.ok).toBe(true);
    expect(result.service).toBe('addis-eats-api');
    expect(result.timestamp).toBeDefined();
  });
});

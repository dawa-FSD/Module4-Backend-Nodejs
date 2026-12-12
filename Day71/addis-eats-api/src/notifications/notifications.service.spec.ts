import { jest } from '@jest/globals';
import { ConfigService } from '@nestjs/config';
import { NotificationsService } from './notifications.service.js';
import type { MailerService } from './interfaces/mailer-service.interface.js';
import type { Order } from '../orders/order.interface.js';

describe('NotificationsService', () => {
  it('should send only one email when the same order is submitted twice', async () => {
    const send = jest.fn().mockResolvedValue(undefined);

    const mailer = { send } as unknown as MailerService;
    const config = {
      get: jest.fn().mockReturnValue('http://localhost:3000'),
    } as unknown as ConfigService;

    const service = new NotificationsService(mailer, config);

    const order = {
      id: 999,
      owner: {
        id: 1,
        name: 'Test Customer',
        email: 'test@example.com',
      },
      restaurantName: 'Test Restaurant',
      lines: [
        { name: 'Pizza', quantity: 1, priceSantim: 30000 },
      ],
      totalSantim: 30000,
      area: 'Bole',
    } as Order;

    service.orderPlaced(order);
    service.orderPlaced(order);

    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        idempotencyKey: 'order-confirmed:999',
      }),
    );
  });
});

import { jest } from '@jest/globals';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Queue } from 'bullmq';

import { OrdersService } from './orders.service.js';
import type { AuthUser } from '../auth/auth-user.interface.js';
import type { NotificationsService } from '../notifications/notifications.service.js';

describe('OrdersService status transitions', () => {
  let service: OrdersService;

  const restaurantUser: AuthUser = {
    id: 10,
    email: 'restaurant@example.com',
    role: 'restaurant',
    permissions: [],
    restaurantId: 1,
  };

  const customerUser: AuthUser = {
    id: 20,
    email: 'customer@example.com',
    role: 'customer',
    permissions: [],
  };

  const createOrder = () =>
    service.create(customerUser, {
      restaurantName: 'Test Restaurant',
      area: 'Bole',
      lines: [
        {
          name: 'Test Dish',
          quantity: 2,
          priceSantim: 5000,
        },
      ],
    });

  beforeEach(() => {
    service = new OrdersService(
      {} as NotificationsService,
      { emit: jest.fn() } as unknown as EventEmitter2,
      {
        add: jest.fn().mockResolvedValue({}),
      } as unknown as Queue,
    );
  });

  it('should create orders with PENDING status', () => {
    const order = createOrder();

    expect(order.status).toBe('PENDING');
  });

  it('should allow a restaurant to move PENDING to PREPARING', () => {
    const order = createOrder();

    const updated = service.updateStatus(
      order.id,
      'PREPARING',
      restaurantUser as any,
    );

    expect(updated.status).toBe('PREPARING');
  });

  it('should reject an unauthorized role with 403', () => {
    const order = createOrder();

    expect(() =>
      service.updateStatus(order.id, 'PREPARING', customerUser as any),
    ).toThrow(ForbiddenException);
  });

  it('should reject an invalid transition with 409', () => {
    const order = createOrder();

    expect(() =>
      service.updateStatus(order.id, 'DELIVERED', restaurantUser as any),
    ).toThrow(ConflictException);
  });

  it('should reject an unknown status with 409', () => {
    const order = createOrder();

    expect(() =>
      service.updateStatus(order.id, 'UNKNOWN', restaurantUser as any),
    ).toThrow(ConflictException);
  });

  it('should return 404 when the order does not exist', () => {
    expect(() =>
      service.updateStatus(999, 'PREPARING', restaurantUser as any),
    ).toThrow(NotFoundException);
  });
});


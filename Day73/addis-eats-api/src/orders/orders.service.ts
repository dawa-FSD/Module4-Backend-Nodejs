import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Queue } from 'bullmq';

import type { AuthUser } from '../auth/auth-user.interface.js';
import type { CreateOrderDto } from './dto/create-order.dto.js';
import type { Order } from './order.interface.js';
import type { OrderRole, OrderStatus } from './transitions.js';

import { NotificationsService } from '../notifications/notifications.service.js';
import { ORDER_STATUS_CHANGED } from '../events.js';
import { NOTIFICATIONS_QUEUE_TOKEN } from '../jobs/queues/jobs.constants.js';
import { TRANSITIONS, canTransition } from './transitions.js';

const ORDER_STATUSES: OrderStatus[] = [
  'PENDING',
  'PREPARING',
  'ON_THE_WAY',
  'DELIVERED',
  'CANCELLED',
];

@Injectable()
export class OrdersService {
  private readonly orders: Order[] = [];
  private nextId = 1;

  constructor(
    private readonly notifications: NotificationsService,
    private readonly events: EventEmitter2,
    @Inject(NOTIFICATIONS_QUEUE_TOKEN)
    private readonly notificationQueue: Queue,
  ) {}

  create(user: AuthUser, dto: CreateOrderDto): Order {
    const lines = dto.lines.map((line) => ({
      name: line.name,
      quantity: line.quantity,
      priceSantim: line.priceSantim,
    }));

    const order: Order = {
      id: this.nextId++,
      owner: {
        id: user.id,
        name: user.email.split('@')[0],
        email: user.email,
      },
      restaurantName: dto.restaurantName,
      lines,
      totalSantim: lines.reduce(
        (total, line) => total + line.quantity * line.priceSantim,
        0,
      ),
      area: dto.area,
      status: 'PENDING',
    };

    this.orders.push(order);

    void this.notificationQueue.add(
      'order-confirmed',
      order,
      {
        jobId: `order-confirmed-${order.id}`,
        attempts: 5,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 100,
        removeOnFail: 500,
      },
    );

    return order;
  }

  findAll(): Order[] {
    return this.orders;
  }

  findOne(id: number): Order | undefined {
    return this.orders.find((order) => order.id === id);
  }

  updateStatus(id: number, status: string, user: AuthUser): Order {
    const order = this.findOne(id);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (!ORDER_STATUSES.includes(status as OrderStatus)) {
      throw new ConflictException('Invalid order status');
    }

    const targetStatus = status as OrderStatus;
    const currentStatus = order.status as OrderStatus;

    if (!ORDER_STATUSES.includes(currentStatus)) {
      throw new ConflictException('Current order status is invalid');
    }

    const role = user.role === 'admin' ? 'staff' : user.role as OrderRole;

    if (!canTransition(currentStatus, targetStatus, role)) {
      const transitionExists = TRANSITIONS[currentStatus].some(
        (transition) => transition.to === targetStatus,
      );

      if (transitionExists) {
        throw new ForbiddenException(
          'Your role cannot perform this order status transition',
        );
      }

      throw new ConflictException('Order status transition is not allowed');
    }

    order.status = targetStatus;

    this.events.emit(ORDER_STATUS_CHANGED, {
      order: { ...order },
      changedBy: user.id,
    });

    return order;
  }
}

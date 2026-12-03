import { Injectable } from '@nestjs/common';

import type { AuthUser } from '../auth/auth-user.interface.js';
import type { CreateOrderDto } from './dto/create-order.dto.js';
import type { Order } from './order.interface.js';

import { NotificationsService } from '../notifications/notifications.service.js';

@Injectable()
export class OrdersService {
  private readonly orders: Order[] = [];
  private nextId = 1;

  constructor(private readonly notifications: NotificationsService) {}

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
    };

    this.orders.push(order);

    // Email is sent in the background.
    this.notifications.orderPlaced(order);

    return order;
  }

  findAll(): Order[] {
    return this.orders;
  }
}

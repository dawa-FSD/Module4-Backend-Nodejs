import { Injectable, NotFoundException } from '@nestjs/common';

import { ORDERS } from './orders.seed';

import { Order, OrderStatus } from './orders.interface';

import { FindOrdersQuery } from './dto/find-orders.query';

import { Page } from '../common/page.interface';

@Injectable()
export class OrdersService {
  private orders: Order[] = [...ORDERS];

  // GET all orders with filtering, sorting and pagination
  findAll(query: FindOrdersQuery): Page<Order> {
    let rows = [...this.orders];

    // 1. FILTER
    if (query.status) {
      rows = rows.filter((order) => order.status === query.status);
    }

    if (query.area) {
      rows = rows.filter((order) => order.area === query.area);
    }

    // 2. SORT
    rows.sort((a, b) => {
      const first = a[query.sort];
      const second = b[query.sort];

      if (typeof first === 'number' && typeof second === 'number') {
        return first - second;
      }

      return String(first).localeCompare(String(second));
    });

    // 3. TOTAL before pagination
    const total = rows.length;

    // 4. PAGINATION
    const items = rows.slice(query.offset, query.offset + query.limit);

    return {
      items,
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  // GET pending orders
  findPending(): Page<Order> {
    const items = this.orders.filter((order) => order.status === 'PENDING');

    return {
      items,
      total: items.length,
      limit: items.length,
      offset: 0,
    };
  }

  // GET orders belonging to one restaurant
  findByRestaurant(restaurantId: number): Page<Order> {
    const items = this.orders.filter(
      (order) => order.restaurantId === restaurantId,
    );

    return {
      items,
      total: items.length,
      limit: items.length,
      offset: 0,
    };
  }

  // GET one order
  findOne(id: number): Order {
    const order = this.orders.find((order) => order.id === id);

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return order;
  }

  // PATCH order status
  updateStatus(id: number, status: OrderStatus): Order {
    const order = this.findOne(id);

    order.status = status;

    return order;
  }

  // DELETE order
  remove(id: number): void {
    this.findOne(id);

    this.orders = this.orders.filter((order) => order.id !== id);
  }
}

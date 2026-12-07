import { Injectable, NotFoundException } from '@nestjs/common';

export interface Order {
  id: number;
  customerName: string;
  restaurantId: number;
  dishId: number;
  quantity: number;
  totalSantim: number;
  status: string;
}

@Injectable()
export class OrdersService {
  private orders: Order[] = [
    {
      id: 1,
      customerName: 'Abebe',
      restaurantId: 1,
      dishId: 1,
      quantity: 2,
      totalSantim: 70000,
      status: 'Pending',
    },
    {
      id: 2,
      customerName: 'Kebede',
      restaurantId: 2,
      dishId: 2,
      quantity: 1,
      totalSantim: 40000,
      status: 'Confirmed',
    },
    {
      id: 3,
      customerName: 'Hana',
      restaurantId: 3,
      dishId: 3,
      quantity: 3,
      totalSantim: 75000,
      status: 'Preparing',
    },
  ];

  findAll(query: { status?: string; sort?: string }): Order[] {
    let result = [...this.orders];

    if (query.status) {
      const statuses = query.status
        .split(',')
        .map((value) => value.trim().toLowerCase());
      result = result.filter((order) =>
        statuses.includes(order.status.toLowerCase()),
      );
    }

    if (query.sort) {
      const field = query.sort.replace(/^-/, '') as keyof Order;
      const direction = query.sort.startsWith('-') ? -1 : 1;

      if (field in result[0]) {
        result.sort((a, b) => {
          const left = a[field];
          const right = b[field];

          if (typeof left === 'number' && typeof right === 'number') {
            return (left - right) * direction;
          }

          return String(left).localeCompare(String(right)) * direction;
        });
      }
    }

    return result;
  }

  create(data: Omit<Order, 'id'>): Order {
    const order: Order = {
      id: Math.max(0, ...this.orders.map((item) => item.id)) + 1,
      ...data,
    };

    this.orders.push(order);
    return order;
  }

  remove(id: number): void {
    const index = this.orders.findIndex((order) => order.id === id);

    // If the order does not exist, do nothing.
    // This makes DELETE idempotent.
    if (index !== -1) {
      this.orders.splice(index, 1);
    }
  }
}

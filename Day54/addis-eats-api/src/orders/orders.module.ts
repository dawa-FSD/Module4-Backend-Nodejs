import { Module } from '@nestjs/common';

import { OrdersController } from './orders.controller';
import { OrderService } from './order.service';

import { ORDER_REPOSITORY, InMemoryOrderRepository } from './order.repository';

import { seedOrders } from '../../seed-orders';

@Module({
  controllers: [OrdersController],

  providers: [
    OrderService,

    {
      provide: ORDER_REPOSITORY,
      useFactory: () => new InMemoryOrderRepository(seedOrders),
    },
  ],

  exports: [OrderService],
})
export class OrdersModule {}

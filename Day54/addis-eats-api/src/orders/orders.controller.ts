import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Inject,
} from '@nestjs/common';

import { OrderService } from './order.service';

import { ORDER_REPOSITORY, type OrderRepository } from './order.repository';

import { CreateOrderDto } from './dto/create-order.dto';

import type { Order } from './order.types';

@Controller('api/orders')
export class OrdersController {
  constructor(
    private readonly orderService: OrderService,

    @Inject(ORDER_REPOSITORY)
    private readonly repository: OrderRepository,
  ) {}

  @Get()
  getOrders(): Order[] {
    return this.repository.all();
  }

  @Get(':id')
  getOrder(@Param('id', ParseIntPipe) id: number): Order {
    return this.orderService.find(id);
  }

  @Post()
  createOrder(@Body() dto: CreateOrderDto): Order {
    const order: Order = {
      id: Date.now(),
      customer: dto.customer,
      area: dto.area,
      status: 'Pending',
      dishes: [],
      totalSantim: dto.totalSantim,
      ...(dto.telebirrPhone ? { telebirrPhone: dto.telebirrPhone } : {}),
    };

    return this.repository.create(order);
  }
}

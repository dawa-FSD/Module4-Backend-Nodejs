import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { OrdersService, Order } from './orders.service';

@Controller({ path: 'orders', version: '1' })
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  findAll(@Query() query: { status?: string; sort?: string }) {
    return this.ordersService.findAll(query);
  }

  @Post()
  create(
    @Body() body: Omit<Order, 'id'>,
    @Res({ passthrough: true }) response: Response,
  ) {
    const order = this.ordersService.create(body);

    response.setHeader('Location', `/api/v1/orders/${order.id}`);

    return order;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.ordersService.remove(id);
  }
}

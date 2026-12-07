import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Header,
} from '@nestjs/common';

import { OrdersService } from './orders.service';

import { FindOrdersQuery } from './dto/find-orders.query';

import { UpdateStatusDto } from './dto/update-status.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // GET /api/orders/pending
  // Static route must come before :id
  @Get('pending')
  findPending() {
    return this.ordersService.findPending();
  }

  // GET /api/orders
  @Get()
  findAll(@Query() query: FindOrdersQuery) {
    return this.ordersService.findAll(query);
  }

  // GET /api/orders/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.findOne(id);
  }

  // POST /api/orders
  @Post()
  @Header('Cache-Control', 'no-store')
  create() {
    // The Day 56 class exercise focuses on
    // listing, filtering, updating and deleting.
    return {
      message: 'Use your existing CreateOrderDto and create service here',
    };
  }

  // PATCH /api/orders/:id/status
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.ordersService.updateStatus(id, dto.status);
  }

  // DELETE /api/orders/:id
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.ordersService.remove(id);
  }
}

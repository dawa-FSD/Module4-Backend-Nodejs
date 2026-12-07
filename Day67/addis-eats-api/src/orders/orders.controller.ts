import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/auth-user.interface.js';
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrderPolicy } from './order.policy.js';

interface AuthenticatedRequest extends Request {
  user: AuthUser;
}

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(request.user, dto);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    const order = this.ordersService.findOne(id);

    if (!order || !OrderPolicy.can(request.user, order)) {
      throw new ForbiddenException('You cannot access this order');
    }

    return order;
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
    @Req() request: AuthenticatedRequest,
  ) {
    const canUpdate =
      request.user.role === 'admin' ||
      request.user.permissions?.includes('orders:update');

    if (!canUpdate) {
      throw new ForbiddenException('You cannot update order status');
    }

    const allowedStatuses = [
      'pending',
      'confirmed',
      'preparing',
      'ready',
      'delivered',
      'cancelled',
    ];

    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('Invalid order status');
    }

    return this.ordersService.updateStatus(
      id,
      status,
      request.user.id,
    );
  }
}

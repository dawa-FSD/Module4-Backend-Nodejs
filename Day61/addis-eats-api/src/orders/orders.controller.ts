import { Controller, Get, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    roles: string[];
  };
}

@Controller('orders')
@ApiBearerAuth()
export class OrdersController {
  @Get()
  findMyOrders(@Req() req: AuthenticatedRequest) {
    return {
      userId: req.user.id,
      orders: [],
      message: 'This protected endpoint requires a valid access token.',
    };
  }
}

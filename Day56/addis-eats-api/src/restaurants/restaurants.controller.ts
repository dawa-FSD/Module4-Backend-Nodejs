import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';

import { RestaurantsService } from './restaurants.service';
import type { Restaurant, Area } from './restaurant.types';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';

import { OrdersService } from '../orders/orders.service';
import type { Order } from '../orders/orders.interface';
import type { Page } from '../common/page.interface';
// import type { Order } from '../orders/orders.interface';

@Controller('restaurants')
export class RestaurantsController {
  constructor(
    private readonly restaurants: RestaurantsService,
    private readonly ordersService: OrdersService,
  ) {}

  // GET /restaurants
  @Get()
  findAll(@Query('area') area?: Area): Restaurant[] {
    return this.restaurants.findAll(area);
  }

  // GET /restaurants/:id/orders
  @Get(':id/orders')
  findRestaurantOrders(@Param('id', ParseIntPipe) id: number): Page<Order> {
    this.restaurants.findOne(id);

    return this.ordersService.findByRestaurant(id);
  }

  // GET /restaurants/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Restaurant {
    return this.restaurants.findOne(id);
  }

  // POST /restaurants
  @Post()
  create(@Body() dto: CreateRestaurantDto): Restaurant {
    return this.restaurants.create(dto);
  }
}

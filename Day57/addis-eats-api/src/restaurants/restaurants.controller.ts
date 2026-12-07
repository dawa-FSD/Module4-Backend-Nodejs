import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { RestaurantsService, Restaurant } from './restaurants.service';

@Controller({ path: 'restaurants', version: '1' })
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  findAll(@Query() query: { area?: string; sort?: string; fields?: string }) {
    const restaurants = this.restaurantsService.findAll(query);

    if (!query.fields) return restaurants;

    const fields = query.fields.split(',').map((field) => field.trim());

    return restaurants.map((restaurant) =>
      Object.fromEntries(
        fields
          .filter((field) => field in restaurant)
          .map((field) => [field, restaurant[field as keyof Restaurant]]),
      ),
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.restaurantsService.findOne(id);
  }

  @Post()
  create(
    @Body() body: Omit<Restaurant, 'id'>,
    @Res({ passthrough: true }) response: Response,
  ) {
    const restaurant = this.restaurantsService.create(body);

    response.setHeader('Location', `/api/v1/restaurants/${restaurant.id}`);

    return restaurant;
  }
}

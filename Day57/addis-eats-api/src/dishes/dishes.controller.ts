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
import { DishesService, Dish } from './dishes.service';

@Controller({ path: 'dishes', version: '1' })
export class DishesController {
  constructor(private readonly dishesService: DishesService) {}

  @Get()
  findAll(
    @Query() query: { category?: string; sort?: string; fields?: string },
  ) {
    const dishes = this.dishesService.findAll(query);

    if (!query.fields) return dishes;

    const fields = query.fields.split(',').map((field) => field.trim());

    return dishes.map((dish) =>
      Object.fromEntries(
        fields
          .filter((field) => field in dish)
          .map((field) => [field, dish[field as keyof Dish]]),
      ),
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.dishesService.findOne(id);
  }

  @Post()
  create(
    @Body() body: Omit<Dish, 'id'>,
    @Res({ passthrough: true }) response: Response,
  ) {
    const dish = this.dishesService.create(body);

    response.setHeader('Location', `/api/v1/dishes/${dish.id}`);

    return dish;
  }
}

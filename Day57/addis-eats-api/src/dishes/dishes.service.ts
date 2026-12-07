import { Injectable, NotFoundException } from '@nestjs/common';

export interface Dish {
  id: number;
  name: string;
  category: string;
  priceSantim: number;
  restaurantId: number;
}

@Injectable()
export class DishesService {
  private dishes: Dish[] = [
    {
      id: 1,
      name: 'Kitfo',
      category: 'Traditional',
      priceSantim: 35000,
      restaurantId: 1,
    },
    {
      id: 2,
      name: 'Doro Wot',
      category: 'Traditional',
      priceSantim: 40000,
      restaurantId: 2,
    },
    {
      id: 3,
      name: 'Shiro',
      category: 'Vegetarian',
      priceSantim: 25000,
      restaurantId: 3,
    },
  ];

  findAll(query: { category?: string; sort?: string }): Dish[] {
    let result = [...this.dishes];

    if (query.category) {
      const categories = query.category
        .split(',')
        .map((value) => value.trim().toLowerCase());
      result = result.filter((dish) =>
        categories.includes(dish.category.toLowerCase()),
      );
    }

    if (query.sort) {
      const field = query.sort.replace(/^-/, '') as keyof Dish;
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

  findOne(id: number): Dish {
    const dish = this.dishes.find((item) => item.id === id);

    if (!dish) {
      throw new NotFoundException(`Dish ${id} not found`);
    }

    return dish;
  }

  create(data: Omit<Dish, 'id'>): Dish {
    const dish: Dish = {
      id: Math.max(0, ...this.dishes.map((item) => item.id)) + 1,
      ...data,
    };

    this.dishes.push(dish);
    return dish;
  }
}

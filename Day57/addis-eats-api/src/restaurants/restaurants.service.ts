import { Injectable, NotFoundException } from '@nestjs/common';

export interface Restaurant {
  id: number;
  name: string;
  area: string;
  address: string;
  rating: number;
}

@Injectable()
export class RestaurantsService {
  private restaurants: Restaurant[] = [
    {
      id: 1,
      name: 'Addis Kitchen',
      area: 'Bole',
      address: 'Bole Road',
      rating: 4.8,
    },
    {
      id: 2,
      name: 'Habesha Restaurant',
      area: 'Piazza',
      address: 'Piazza',
      rating: 4.5,
    },
    {
      id: 3,
      name: 'Oromia Food House',
      area: 'Sar Bet',
      address: 'Sar Bet',
      rating: 4.6,
    },
  ];

  findAll(query: { area?: string; sort?: string }): Restaurant[] {
    let result = [...this.restaurants];

    if (query.area) {
      const areas = query.area
        .split(',')
        .map((value) => value.trim().toLowerCase());
      result = result.filter((restaurant) =>
        areas.includes(restaurant.area.toLowerCase()),
      );
    }

    if (query.sort) {
      const field = query.sort.replace(/^-/, '') as keyof Restaurant;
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

  findOne(id: number): Restaurant {
    const restaurant = this.restaurants.find((item) => item.id === id);

    if (!restaurant) {
      throw new NotFoundException(`Restaurant ${id} not found`);
    }

    return restaurant;
  }

  create(data: Omit<Restaurant, 'id'>): Restaurant {
    const restaurant: Restaurant = {
      id: Math.max(0, ...this.restaurants.map((item) => item.id)) + 1,
      ...data,
    };

    this.restaurants.push(restaurant);
    return restaurant;
  }
}

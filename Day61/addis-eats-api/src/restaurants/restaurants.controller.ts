import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';

@Public()
@Controller('restaurants')
export class RestaurantsController {
  @Get()
  findAll() {
    return [
      { id: 1, name: 'Yod Abyssinia', city: 'Addis Ababa' },
      { id: 2, name: 'Kategna Restaurant', city: 'Addis Ababa' },
    ];
  }
}

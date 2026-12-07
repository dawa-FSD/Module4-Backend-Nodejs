import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from './common/decorators/roles.decorator';
import { ParseAreaPipe } from './common/pipes/parse-area.pipe';
import type { Area } from './common/pipes/parse-area.pipe';
import { SlowService } from './slow.service';

@Controller()
export class AppController {
  constructor(private readonly slowService: SlowService) {}

  @Get('health')
  health() {
    return { status: 'ok' };
  }

  @Get('restaurants')
  getRestaurants(@Query('area', ParseAreaPipe) area: Area) {
    return {
      area,
      restaurants: [],
    };
  }

  @Get('staff')
  @Roles('staff')
  getStaff() {
    return {
      message: 'Welcome staff member.',
    };
  }

  @Get('slow')
  slow() {
    return this.slowService.waitFor(6000);
  }
}

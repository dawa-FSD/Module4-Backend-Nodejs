import { Type } from 'class-transformer';
import { IsOptional, IsIn, IsInt, Min, Max } from 'class-validator';

import { AREAS, ORDER_STATUSES } from '../orders.interface';
import type { Area, OrderStatus } from '../orders.interface';

export class FindOrdersQuery {
  @IsOptional()
  @IsIn(ORDER_STATUSES)
  status?: OrderStatus;

  @IsOptional()
  @IsIn(AREAS)
  area?: Area;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset: number = 0;

  @IsOptional()
  @IsIn(['customer', 'area', 'totalSantim'])
  sort: 'customer' | 'area' | 'totalSantim' = 'customer';
}

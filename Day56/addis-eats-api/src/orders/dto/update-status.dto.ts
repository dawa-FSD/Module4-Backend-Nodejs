import { IsIn } from 'class-validator';

import { ORDER_STATUSES } from '../orders.interface';
import type { OrderStatus } from '../orders.interface';

export class UpdateStatusDto {
  @IsIn(ORDER_STATUSES)
  status: OrderStatus;
}

import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsInt,
  Min,
  IsOptional,
  Matches,
} from 'class-validator';

import type { Area } from '../order.types';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  customer!: string;

  @IsEnum(['Bole', 'Piassa', 'Kazanchis'])
  area!: Area;

  @IsInt()
  @Min(0)
  totalSantim!: number;

  @IsOptional()
  @Matches(/^09\d{8}$/)
  telebirrPhone?: string;
}

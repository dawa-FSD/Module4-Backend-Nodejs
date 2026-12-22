
import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsInt,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderLineDto {
  @ApiProperty({
    example: 'Special Burger',
    description: 'Name of the ordered dish',
  })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({
    example: 2,
    description: 'Number of items ordered',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity!: number;

  @ApiProperty({
    example: 15000,
    description: 'Price per item in santim',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  priceSantim!: number;
}

export class CreateOrderDto {
  @ApiProperty({
    example: 'Addis Eats Test Restaurant',
    description: 'Restaurant name',
  })
  @IsString()
  @MinLength(2)
  restaurantName!: string;

  @ApiProperty({
    example: 'Bole',
    description: 'Delivery area',
  })
  @IsString()
  @MinLength(2)
  area!: string;

  @ApiProperty({
    type: [CreateOrderLineDto],
    description: 'List of dishes included in the order',
    example: [
      {
        name: 'Special Burger',
        quantity: 2,
        priceSantim: 15000,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderLineDto)
  lines!: CreateOrderLineDto[];
}

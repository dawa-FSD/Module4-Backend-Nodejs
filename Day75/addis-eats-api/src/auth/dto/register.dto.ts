
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    example: 'Abebe Kebede',
    description: 'Full name of the user',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    example: 'abebe@example.com',
    description: 'Unique email address',
  })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    example: 'StrongPass123!',
    description: 'Password (8–128 characters)',
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @ApiProperty({
    example: 'customer',
    enum: ['customer', 'courier', 'restaurant', 'staff'],
    description: 'Role assigned to the new user',
  })
  @IsIn(['customer', 'courier', 'restaurant', 'staff'])
  role!: 'customer' | 'courier' | 'restaurant' | 'staff';

  @ApiPropertyOptional({
    example: 1,
    description: 'Required when registering a restaurant user',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  restaurantId?: number;
}

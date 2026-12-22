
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
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @IsIn(['customer', 'courier', 'restaurant', 'staff'])
  role!: 'customer' | 'courier' | 'restaurant' | 'staff';

  @IsOptional()
  @IsInt()
  @Min(1)
  restaurantId?: number;
}

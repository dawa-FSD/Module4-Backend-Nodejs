import { IsIn, IsString } from 'class-validator';

export class TriageResultDto {
  @IsString()
  @IsIn(['DELIVERY_FAILURE', 'FOOD_QUALITY', 'PAYMENT', 'ACCOUNT', 'OTHER'])
  category!: string;

  @IsString()
  @IsIn(['LOW', 'HIGH'])
  urgency!: string;
}

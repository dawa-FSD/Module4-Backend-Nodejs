import { Module } from '@nestjs/common';
import { RestaurantsController } from './restaurants.controller.js';
import { UploadsModule } from '../../upload/uploads.module.js';
import { ImageRecordRepository } from '../database/image-record.repository.js';
import { PolicyGuard } from '../policies/policy.guard.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';

@Module({
  imports: [UploadsModule],
  controllers: [RestaurantsController],
  providers: [ImageRecordRepository, PolicyGuard, JwtAuthGuard],
})
export class RestaurantsModule {}

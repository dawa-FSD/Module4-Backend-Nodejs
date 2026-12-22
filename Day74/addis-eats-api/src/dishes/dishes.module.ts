import { Module } from '@nestjs/common';
import { DishesController } from './dishes.controller.js';
import { UploadsModule } from '../upload/uploads.module.js';
import { ImageRecordRepository } from '../common/database/image-record.repository.js';
import { PolicyGuard } from '../common/policies/policy.guard.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Module({
  imports: [UploadsModule],
  controllers: [DishesController],
  providers: [ImageRecordRepository, PolicyGuard, JwtAuthGuard],
})
export class DishesModule {}

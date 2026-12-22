import { Module } from '@nestjs/common';

import { NotificationsModule } from '../notifications/notifications.module.js';
import { JobsQueuesModule } from '../jobs/queues/jobs-queues.module.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

@Module({
  imports: [NotificationsModule, JobsQueuesModule],
  controllers: [OrdersController],
  providers: [OrdersService, JwtAuthGuard],
  exports: [OrdersService],
})
export class OrdersModule {}

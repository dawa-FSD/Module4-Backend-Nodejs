import { Module } from '@nestjs/common';
import { AiModule } from '../common/ai/ai.module.js';

import { NotificationsService } from './notifications.service.js';
import { ConsoleMailerService } from './mailers/console-mailer.service.js';
import { MAILER } from './interfaces/mailer-service.interface.js';
import { JobsQueuesModule } from '../jobs/queues/jobs-queues.module.js';
import { JobsWorkerService } from '../jobs/processors/jobs-worker.service.js';

@Module({
  imports: [JobsQueuesModule, AiModule],
  providers: [
    NotificationsService,
    ConsoleMailerService,
    JobsWorkerService,
    {
      provide: MAILER,
      useExisting: ConsoleMailerService,
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}


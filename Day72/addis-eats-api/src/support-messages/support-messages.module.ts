import { Module } from '@nestjs/common';

import { AiModule } from '../common/ai/ai.module.js';
import { JobsQueuesModule } from '../jobs/queues/jobs-queues.module.js';
import { SupportMessagesController } from './support-messages.controller.js';
import { SupportMessagesService } from './support-messages.service.js';

@Module({
  imports: [AiModule, JobsQueuesModule],
  controllers: [SupportMessagesController],
  providers: [SupportMessagesService],
})
export class SupportMessagesModule {}

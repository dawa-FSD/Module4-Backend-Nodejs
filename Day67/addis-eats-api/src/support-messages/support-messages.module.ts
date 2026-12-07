import { Module } from '@nestjs/common';

import { AiModule } from '../common/ai/ai.module.js';
import { SupportMessagesController } from './support-messages.controller.js';
import { SupportMessagesService } from './support-messages.service.js';

@Module({
  imports: [AiModule],
  controllers: [SupportMessagesController],
  providers: [SupportMessagesService],
})
export class SupportMessagesModule {}

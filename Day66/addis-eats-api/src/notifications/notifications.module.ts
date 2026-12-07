import { Module } from '@nestjs/common';

import { NotificationsService } from './notifications.service.js';
import { ConsoleMailerService } from './mailers/console-mailer.service.js';
import { MAILER } from './interfaces/mailer-service.interface.js';

@Module({
  providers: [
    NotificationsService,
    ConsoleMailerService,
    {
      provide: MAILER,
      useExisting: ConsoleMailerService,
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}

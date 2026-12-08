import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';

import {
  NOTIFICATIONS_QUEUE,
  NOTIFICATIONS_QUEUE_TOKEN,
  REDIS_CONNECTION,
  SUPPORT_TRIAGE_QUEUE,
  SUPPORT_TRIAGE_QUEUE_TOKEN,
} from './jobs.constants.js';

@Module({
  providers: [
    {
      provide: REDIS_CONNECTION,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const options = {
          host: config.get<string>('REDIS_HOST'),
          port: Number(config.get<string>('REDIS_PORT')),
          username: config.get<string>('REDIS_USERNAME') || 'default',
          password: config.get<string>('REDIS_PASSWORD'),
          maxRetriesPerRequest: null,
          ...(config.get<string>('REDIS_TLS') === 'true'
            ? { tls: {} }
            : {}),
        };

        return new Redis(options);
      },
    },
    {
      provide: NOTIFICATIONS_QUEUE_TOKEN,
      inject: [REDIS_CONNECTION],
      useFactory: (connection: Redis) =>
        new Queue(NOTIFICATIONS_QUEUE, { connection }),
    },
    {
      provide: SUPPORT_TRIAGE_QUEUE_TOKEN,
      inject: [REDIS_CONNECTION],
      useFactory: (connection: Redis) =>
        new Queue(SUPPORT_TRIAGE_QUEUE, { connection }),
    },
  ],
  exports: [
    REDIS_CONNECTION,
    NOTIFICATIONS_QUEUE_TOKEN,
    SUPPORT_TRIAGE_QUEUE_TOKEN,
  ],
})
export class JobsQueuesModule {}


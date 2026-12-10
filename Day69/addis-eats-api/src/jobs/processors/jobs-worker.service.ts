import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Worker, Job } from 'bullmq';
import { Redis } from 'ioredis';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { REDIS_CONNECTION, NOTIFICATIONS_QUEUE, SUPPORT_TRIAGE_QUEUE } from '../queues/jobs.constants.js';
import { NotificationsService } from '../../notifications/notifications.service.js';
import { AI_SERVICE } from '../../common/ai/ai-service.interface.js';
import type { AiService } from '../../common/ai/ai-service.interface.js';
import { TriageResultDto } from '../../support-messages/dto/triage-result.dto.js';

@Injectable()
export class JobsWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(JobsWorkerService.name);
  private workers: Worker[] = [];
  private systemPrompt = '';

  constructor(
    @Inject(REDIS_CONNECTION) private readonly redis: Redis,
    private readonly notifications: NotificationsService,
    @Inject(AI_SERVICE) private readonly aiService: AiService,
  ) {}

  async onModuleInit() {
    this.systemPrompt = await readFile(
      resolve(process.cwd(), 'prompts', 'triage.system.md'),
      'utf8',
    );

    const notificationWorker = new Worker(
      NOTIFICATIONS_QUEUE,
      async (job: Job) => {
        if (job.name === 'order-confirmed') {
          this.notifications.orderPlaced(job.data);
        }
      },
      { connection: this.redis, concurrency: 5 },
    );

    const triageWorker = new Worker(
      SUPPORT_TRIAGE_QUEUE,
      async (job: Job) => {
        const message = String(job.data.message)
          .replace(/\b(?:my name is|name is|i am|i'm|this is)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/gi, '[REDACTED_NAME]')
          .replace(/(?<!\w)\+?\d[\d\s().-]{7,}\d(?!\w)/g, '[REDACTED_PHONE]');

        const result = await this.aiService.complete({
          system: this.systemPrompt,
          user: message,
          maxTokens: 100,
          temperature: 0,
        });

        const dto = plainToInstance(TriageResultDto, JSON.parse(result.text));
        const errors = await validate(dto);

        if (errors.length) {
          throw new Error('AI returned invalid triage data');
        }

        this.logger.log(
          `Support message ${job.data.id}: ${dto.category}/${dto.urgency}`,
        );

        return dto;
      },
      { connection: this.redis, concurrency: 5 },
    );

    for (const worker of [notificationWorker, triageWorker]) {
      worker.on('completed', (job) => this.logger.log(`Job completed: ${job.id}`));
      worker.on('failed', (job, error) => this.logger.error(`Job failed: ${job?.id} - ${error.message}`));
    }

    this.workers = [notificationWorker, triageWorker];
  }

  async onModuleDestroy() {
    await Promise.all(this.workers.map((worker) => worker.close()));
  }
}

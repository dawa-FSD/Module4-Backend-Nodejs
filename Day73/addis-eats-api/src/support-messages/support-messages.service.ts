import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import {
  AI_SERVICE,
} from '../common/ai/ai-service.interface.js';
import type {
  AiService,
} from '../common/ai/ai-service.interface.js';
import { SUPPORT_TRIAGE_QUEUE_TOKEN } from '../jobs/queues/jobs.constants.js';
import { TriageResultDto } from './dto/triage-result.dto.js';

@Injectable()
export class SupportMessagesService implements OnModuleInit {
  private readonly logger = new Logger(SupportMessagesService.name);
  private nextId = 1;
  private systemPrompt = '';
  readonly results = new Map<number, { category: string; urgency: string }>();

  constructor(
    @Inject(SUPPORT_TRIAGE_QUEUE_TOKEN)
    private readonly queue: Queue,
    @Inject(AI_SERVICE)
    private readonly aiService: AiService,
  ) {}

  async onModuleInit(): Promise<void> {
    this.systemPrompt = await readFile(
      resolve(process.cwd(), 'prompts', 'triage.system.md'),
      'utf8',
    );
    this.logger.log('Support triage system prompt loaded');
  }

  create(message: string): { id: number; status: string } {
    const id = this.nextId++;

    void this.queue.add(
      'classify-support-message',
      { id, message },
      {
        jobId: `support-triage-${Date.now()}-${id}`,
        attempts: 5,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 100,
        removeOnFail: 500,
      },
    );

    return { id, status: 'RECEIVED' };
  }

  async classify(input: { id: number; message: string }): Promise<void> {
    const fallback = { category: 'OTHER', urgency: 'LOW' };

    try {
      if (!this.systemPrompt) {
        this.systemPrompt = await readFile(
          resolve(process.cwd(), 'prompts', 'triage.system.md'),
          'utf8',
        );
      }

      const safeMessage = input.message
        .replace(
          /\b(?:my name is|name is|i am|i'm|this is)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/gi,
          '[REDACTED_NAME]',
        )
        .replace(/(?<!\w)\+?\d[\d\s().-]{7,}\d(?!\w)/g, '[REDACTED_PHONE]');

      let timeout: ReturnType<typeof setTimeout> | undefined;

      try {
        const result = await Promise.race([
          this.aiService.complete({
            system: this.systemPrompt,
            user: safeMessage,
            maxTokens: 100,
            temperature: 0,
          }),
          new Promise<never>((_, reject) => {
            timeout = setTimeout(
              () => reject(new Error('AI request timed out')),
              5000,
            );
          }),
        ]);

        const dto = plainToInstance(
          TriageResultDto,
          JSON.parse(result.text),
        );
        const errors = await validate(dto);

        if (errors.length > 0) {
          throw new Error('Invalid AI classification');
        }

        this.results.set(input.id, {
          category: dto.category,
          urgency: dto.urgency,
        });
      } finally {
        if (timeout) clearTimeout(timeout);
      }
    } catch (error) {
      this.logger.warn(
        `Support message ${input.id} classification failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );
      this.results.set(input.id, fallback);
    }
  }
}

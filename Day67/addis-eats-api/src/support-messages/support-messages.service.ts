import {
  Inject,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AI_SERVICE } from '../common/ai/ai-service.interface.js';
import type {
  AiService,
  CompletionInput,
  CompletionResult,
} from '../common/ai/ai-service.interface.js';
import { TriageResultDto } from './dto/triage-result.dto.js';

interface SupportMessageEvent {
  id: number;
  message: string;
}

@Injectable()
export class SupportMessagesService implements OnModuleInit {
  private readonly logger = new Logger(SupportMessagesService.name);
  private systemPrompt = '';
  private nextId = 1;

  private readonly results = new Map<number, TriageResultDto>();

  constructor(
    @Inject(AI_SERVICE)
    private readonly aiService: AiService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async onModuleInit(): Promise<void> {
    const promptPath = resolve(
      process.cwd(),
      'prompts',
      'triage.system.md',
    );

    this.systemPrompt = await readFile(promptPath, 'utf8');
    this.logger.log('Support triage system prompt loaded');
  }

  create(message: string): { id: number; status: string } {
    const id = this.nextId++;

    this.eventEmitter.emit('support.message.created', {
      id,
      message,
    } satisfies SupportMessageEvent);

    return {
      id,
      status: 'RECEIVED',
    };
  }

  private redactPersonalInformation(message: string): string {
    return message
      .replace(
        /\b(?:my name is|name is|i am|i'm|this is)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/gi,
        '[REDACTED_NAME]',
      )
      .replace(
        /(?<!\w)\+?\d[\d\s().-]{7,}\d(?!\w)/g,
        '[REDACTED_PHONE]',
      );
  }

  private async completeWithTimeout(
    input: CompletionInput,
  ): Promise<CompletionResult> {
    let timeout: ReturnType<typeof setTimeout> | undefined;

    try {
      return await Promise.race([
        this.aiService.complete(input),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(
            () => reject(new Error('AI request timed out')),
            5000,
          );
        }),
      ]);
    } finally {
      if (timeout) {
        clearTimeout(timeout);
      }
    }
  }

  @OnEvent('support.message.created')
  async classify(event: SupportMessageEvent): Promise<void> {
    try {
      const result = await this.completeWithTimeout({
        system: this.systemPrompt,
        user: this.redactPersonalInformation(event.message),
        maxTokens: 100,
        temperature: 0,
      });

      const parsed: unknown = JSON.parse(result.text);
      const dto = plainToInstance(TriageResultDto, parsed);
      const errors = await validate(dto);

      if (errors.length > 0) {
        throw new Error('AI returned invalid triage data');
      }

      this.results.set(event.id, dto);

      this.logger.log(
        `Support message ${event.id} classified: ${dto.category}/${dto.urgency}`,
      );
    } catch (error) {
      const fallback = plainToInstance(TriageResultDto, {
        category: 'OTHER',
        urgency: 'LOW',
      });

      this.results.set(event.id, fallback);

      this.logger.warn(
        `Support message ${event.id} used fallback: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );
    }
  }
}


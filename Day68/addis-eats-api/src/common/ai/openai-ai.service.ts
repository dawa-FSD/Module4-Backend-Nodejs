import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type {
  AiService,
  CompletionInput,
  CompletionResult,
} from './ai-service.interface.js';

@Injectable()
export class OpenAiAiService implements AiService {
  private readonly logger = new Logger(OpenAiAiService.name);
  private readonly apiKey: string;
  private readonly model: string;

  constructor(config: ConfigService) {
    this.apiKey = config.getOrThrow<string>('OPENAI_API_KEY');
    this.model = config.get<string>('OPENAI_MODEL') ?? 'gpt-4o-mini';
  }

  async complete(input: CompletionInput): Promise<CompletionResult> {
    const startedAt = Date.now();
    const maxTokens = Math.min(Math.max(input.maxTokens, 1), 300);

    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await fetch(
        'https://api.openai.com/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: this.model,
            messages: [
              { role: 'system', content: input.system },
              { role: 'user', content: input.user },
            ],
            temperature: 0,
            max_tokens: maxTokens,
          }),
          signal: AbortSignal.timeout(10_000),
        },
      );

      if (!response.ok) {
        const retryable =
          response.status === 429 || response.status >= 500;

        if (retryable && attempt < 2) {
          await new Promise((resolve) =>
            setTimeout(resolve, 250 * (attempt + 1)),
          );
          continue;
        }

        throw new Error(`OpenAI request failed with status ${response.status}`);
      }

      const data: {
        choices?: Array<{ message?: { content?: string | null } }>;
        usage?: {
          prompt_tokens?: number;
          completion_tokens?: number;
        };
      } = await response.json();

      const text = data.choices?.[0]?.message?.content;

      if (typeof text !== 'string' || text.length === 0) {
        throw new Error('OpenAI returned an empty response');
      }

      const result: CompletionResult = {
        text,
        promptTokens: data.usage?.prompt_tokens ?? 0,
        completionTokens: data.usage?.completion_tokens ?? 0,
      };

      this.logger.log(
        `OpenAI completed in ${Date.now() - startedAt}ms, inTok=${result.promptTokens}, outTok=${result.completionTokens}`,
      );

      return result;
    }

    throw new Error('OpenAI request failed after retries');
  }
}

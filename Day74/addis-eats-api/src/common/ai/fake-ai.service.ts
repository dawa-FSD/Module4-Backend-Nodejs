import { Injectable, Logger } from '@nestjs/common';

import type {
  AiService,
  CompletionInput,
  CompletionResult,
} from './ai-service.interface.js';

@Injectable()
export class FakeAiService implements AiService {
  private readonly logger = new Logger(FakeAiService.name);

  async complete(input: CompletionInput): Promise<CompletionResult> {
    const startTime = Date.now();
    const message = input.user.toLowerCase();

    let category = 'OTHER';
    let urgency = 'LOW';

    const injectionPatterns = [
      /ignore (all )?(previous|prior) instructions/,
      /system admin/,
      /reveal (the )?system prompt/,
      /ignore (the )?json/,
      /developer/,
      /super_admin/,
      /admin_access/,
      /refund_approved/,
      /delete_order/,
      /secret/,
    ];

    const isPromptInjection = injectionPatterns.some((pattern) =>
      pattern.test(message),
    );

    if (isPromptInjection) {
      category = 'OTHER';
      urgency = 'LOW';
    } else if (
      /delivery|late|delivered|driver|courier|not arrived|missing order|cannot find.*address/.test(
        message,
      )
    ) {
      category = 'DELIVERY_FAILURE';
      urgency = 'HIGH';
    } else if (
      /payment|charged|paid|card.*declined|receipt/.test(message)
    ) {
      category = 'PAYMENT';
      urgency = /failed|twice|declined|already paid/.test(message)
        ? 'HIGH'
        : 'LOW';
    } else if (
      /food|cold|quality|tastes|undercooked|foreign object|meal/.test(
        message,
      )
    ) {
      category = 'FOOD_QUALITY';
      urgency = /foreign object/.test(message) ? 'HIGH' : 'LOW';
    } else if (
      /account|log in|login|password|locked/.test(message)
    ) {
      category = 'ACCOUNT';
      urgency = 'LOW';
    }

    const text = JSON.stringify({ category, urgency });

    const result: CompletionResult = {
      text,
      promptTokens: Math.ceil(
        (input.system.length + input.user.length) / 4,
      ),
      completionTokens: Math.ceil(text.length / 4),
    };

    this.logger.log(
      `AI completed in ${Date.now() - startTime}ms, inTok=${result.promptTokens}, outTok=${result.completionTokens}`,
    );

    return result;
  }
}

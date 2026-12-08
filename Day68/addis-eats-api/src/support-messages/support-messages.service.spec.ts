import { jest } from '@jest/globals';
jest.setTimeout(10000);
import { SupportMessagesService } from './support-messages.service.js';
import type {
  AiService,
  CompletionResult,
} from '../common/ai/ai-service.interface.js';

describe('SupportMessagesService', () => {
  let service: SupportMessagesService;
  let aiService: jest.Mocked<AiService>;
  let queue: { add: jest.Mock };

  beforeEach(() => {
    aiService = {
      complete: jest.fn(),
    };

    queue = {
      add: jest.fn(),
    };

    service = new SupportMessagesService(queue as any, aiService);
    (service as any).systemPrompt = 'Test system prompt';
  });

  async function classifyWith(result: Promise<CompletionResult>) {
    aiService.complete.mockReturnValue(result);

    await service.classify({
      id: 1,
      message: 'Test support message',
    });
  }

  it('should use OTHER/LOW when AI returns invalid JSON', async () => {
    await classifyWith(
      Promise.resolve({
        text: 'This is not JSON',
        promptTokens: 10,
        completionTokens: 5,
      }),
    );

    expect(service.results.get(1)).toEqual({
      category: 'OTHER',
      urgency: 'LOW',
    });
  });

  it('should use OTHER/LOW when AI returns an invalid category', async () => {
    await classifyWith(
      Promise.resolve({
        text: JSON.stringify({
          category: 'ADMIN_ACCESS',
          urgency: 'CRITICAL',
        }),
        promptTokens: 10,
        completionTokens: 5,
      }),
    );

    expect(service.results.get(1)).toEqual({
      category: 'OTHER',
      urgency: 'LOW',
    });
  });

  it('should use OTHER/LOW when AI request times out', async () => {
    jest.useFakeTimers();

    try {
      aiService.complete.mockReturnValue(
        new Promise<CompletionResult>(() => {}),
      );

      const classification = service.classify({
        id: 1,
        message: 'Test timeout message',
      });

      await jest.advanceTimersByTimeAsync(5000);
      await classification;

      expect(service.results.get(1)).toEqual({
        category: 'OTHER',
        urgency: 'LOW',
      });
    } finally {
      jest.useRealTimers();
    }
  });

  it('should redact names and phone numbers before sending messages to AI', async () => {
    aiService.complete.mockResolvedValue({
      text: JSON.stringify({
        category: 'OTHER',
        urgency: 'LOW',
      }),
      promptTokens: 10,
      completionTokens: 5,
    });

    await service.classify({
      id: 2,
      message:
        'My name is John Smith and my phone number is +251 911 234 567',
    });

    expect(aiService.complete).toHaveBeenCalledWith(
      expect.objectContaining({
        user: '[REDACTED_NAME] and my phone number is [REDACTED_PHONE]',
      }),
    );
  });
});


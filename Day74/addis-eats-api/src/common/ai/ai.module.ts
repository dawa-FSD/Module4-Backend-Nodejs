import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AI_SERVICE } from './ai-service.interface.js';
import { FakeAiService } from './fake-ai.service.js';
import { OpenAiAiService } from './openai-ai.service.js';

@Module({
  providers: [
    FakeAiService,
    {
      provide: AI_SERVICE,
      inject: [ConfigService, FakeAiService],
      useFactory: (
        config: ConfigService,
        fakeAiService: FakeAiService,
      ) => {
        const provider = config.get<string>('AI_PROVIDER', 'fake');

        if (provider === 'openai') {
          return new OpenAiAiService(config);
        }

        if (provider !== 'fake') {
          throw new Error('AI_PROVIDER must be fake or openai');
        }

        return fakeAiService;
      },
    },
  ],
  exports: [AI_SERVICE],
})
export class AiModule {}

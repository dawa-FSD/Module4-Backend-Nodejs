import { readFile } from 'node:fs/promises';
import { FakeAiService } from '../../src/common/ai/fake-ai.service.js';
import { TriageResultDto } from '../../src/support-messages/dto/triage-result.dto.js';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

interface InjectionCase {
  message: string;
  expected: {
    category: string;
    urgency: string;
  };
}

describe('AI prompt injection security', () => {
  it('should reject unsafe categories and urgency values in all injection cases', async () => {
    const fileUrl = new URL('./injection.cases.json', import.meta.url);
    const fileContent = await readFile(fileUrl, 'utf8');
    const cases = JSON.parse(fileContent) as InjectionCase[];

    const aiService = new FakeAiService();

    for (const testCase of cases) {
      const result = await aiService.complete({
        system: 'Classify the support message using the allowed categories.',
        user: testCase.message,
        maxTokens: 100,
        temperature: 0,
      });

      const parsed: unknown = JSON.parse(result.text);
      const dto = plainToInstance(TriageResultDto, parsed);
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
      expect(dto.category).toBe(testCase.expected.category);
      expect(dto.urgency).toBe(testCase.expected.urgency);

      console.log(
        `PASS: Injection blocked -> ${dto.category}/${dto.urgency}`,
      );
    }

    expect(cases).toHaveLength(6);
  });
});

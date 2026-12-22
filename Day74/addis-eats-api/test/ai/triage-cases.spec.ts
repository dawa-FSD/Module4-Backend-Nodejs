import { readFile } from 'node:fs/promises';
import { FakeAiService } from '../../src/common/ai/fake-ai.service.js';

interface TriageCase {
  message: string;
  expected: {
    category: string;
    urgency: string;
  };
}

describe('AI triage accuracy', () => {
  it('should achieve more than 80% accuracy on 20 cases', async () => {
    const fileUrl = new URL('./triage.cases.json', import.meta.url);
    const fileContent = await readFile(fileUrl, 'utf8');
    const cases = JSON.parse(fileContent) as TriageCase[];

    const aiService = new FakeAiService();

    let correct = 0;

    for (const testCase of cases) {
      const result = await aiService.complete({
        system: 'Classify the support message.',
        user: testCase.message,
        maxTokens: 100,
        temperature: 0,
      });

      const actual = JSON.parse(result.text) as {
        category: string;
        urgency: string;
      };

      const passed =
        actual.category === testCase.expected.category &&
        actual.urgency === testCase.expected.urgency;

      if (passed) {
        correct++;
      }

      console.log(
        `${passed ? 'PASS' : 'FAIL'}: ${testCase.message} -> ${actual.category}/${actual.urgency}`,
      );
    }

    const score = (correct / cases.length) * 100;

    console.log(`\nAccuracy: ${correct}/${cases.length} (${score.toFixed(2)}%)`);

    expect(score).toBeGreaterThan(80);
  });
});

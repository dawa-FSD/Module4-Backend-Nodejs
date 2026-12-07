import { Injectable } from '@nestjs/common';

@Injectable()
export class SlowService {
  async waitFor(milliseconds = 6000) {
    await new Promise((resolve) => setTimeout(resolve, milliseconds));

    return {
      message: 'Slow operation completed.',
      waitedMs: milliseconds,
    };
  }
}

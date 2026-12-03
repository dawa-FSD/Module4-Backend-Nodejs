import { Injectable, Logger } from '@nestjs/common';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import type {
  MailerService,
  SendMailInput,
} from '../interfaces/mailer-service.interface.js';

@Injectable()
export class ConsoleMailerService implements MailerService {
  private readonly logger = new Logger('Mail');

  async send(input: SendMailInput): Promise<void> {
    const directory = join(process.cwd(), 'tmp', 'mail');

    await mkdir(directory, { recursive: true });

    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.html`;

    await writeFile(join(directory, fileName), input.html, 'utf8');

    this.logger.log(`to=${this.mask(input.to)} subject="${input.subject}"`);
  }

  private mask(email: string): string {
    const [name, domain] = email.split('@');

    if (!name || !domain) return '***';

    return `${name.slice(0, 3)}***@${domain}`;
  }
}

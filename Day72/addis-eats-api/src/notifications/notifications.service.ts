import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { MAILER } from './interfaces/mailer-service.interface.js';
import type { MailerService } from './interfaces/mailer-service.interface.js';
import type { Order } from '../orders/order.interface.js';

import {
  renderOrderConfirmedHtml,
  renderOrderConfirmedText,
} from './templates/order-confirmed.template.js';

import { formatEtb } from './templates/format-etb.js';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  private readonly sent = new Set<string>();
  private readonly pending = new Set<string>();

  constructor(
    @Inject(MAILER)
    private readonly mailer: MailerService,
    private readonly config: ConfigService,
  ) {}

  orderPlaced(order: Order): void {
    const key = `order-confirmed:${order.id}`;

    if (this.sent.has(key) || this.pending.has(key)) {
      return;
    }

    this.pending.add(key);

    const appUrl =
      this.config.get<string>('APP_URL') ?? 'http://localhost:3000';

    const data = {
      id: order.id,
      customer: order.owner.name,
      restaurantName: order.restaurantName,
      lines: order.lines,
      totalSantim: order.totalSantim,
      area: order.area,
      appUrl,
    };

    const message = {
      to: order.owner.email,
      subject: `Your ${order.restaurantName} order is confirmed — ${formatEtb(order.totalSantim)}`,
      html: renderOrderConfirmedHtml(data),
      text: renderOrderConfirmedText(data),
      idempotencyKey: key,
    };

    void this.mailer
      .send(message)
      .then(() => {
        this.sent.add(key);
      })
      .catch(() => {
        this.logger.error(`Confirmation email failed for order ${order.id}`);
      })
      .finally(() => {
        this.pending.delete(key);
      });
  }
}

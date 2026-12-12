import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { monitorEventLoopDelay } from 'node:perf_hooks';

@Injectable()
export class JobsMonitorService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(JobsMonitorService.name);
  private histogram = monitorEventLoopDelay({ resolution: 20 });
  private timer?: NodeJS.Timeout;

  onModuleInit() {
    this.histogram.enable();

    this.timer = setInterval(() => {
      const delayMs = this.histogram.mean / 1e6;
      this.logger.log(`Event loop average delay: ${delayMs.toFixed(2)} ms`);
      this.histogram.reset();
    }, 10000);
  }

  @Cron('0 2 * * *')
  async dailyMaintenance() {
    this.logger.log('Daily maintenance check started');
    this.logger.log('Queue maintenance check completed');
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
    this.histogram.disable();
  }
}

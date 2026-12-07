import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();

    const method = request.method;
    const path = request.originalUrl;
    const handler = context.getHandler().name;
    const requestId = request.headers['x-request-id'] ?? 'unknown';

    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        complete: () => {
          this.logger.log(
            JSON.stringify({
              method,
              path,
              handler,
              outcome: 'success',
              durationMs: Date.now() - startTime,
              requestId,
            }),
          );
        },
        error: () => {
          this.logger.error(
            JSON.stringify({
              method,
              path,
              handler,
              outcome: 'failure',
              durationMs: Date.now() - startTime,
              requestId,
            }),
          );
        },
      }),
    );
  }
}

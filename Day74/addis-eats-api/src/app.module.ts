import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { StorageModule } from './common/storage/storage.module.js';
import { UploadsModule } from './upload/uploads.module.js';
import { RestaurantsModule } from './common/restaurants/restaurants.module.js';
import { DishesModule } from './dishes/dishes.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { OrdersGateway } from './gateway/orders.gateway.js';
import { SupportMessagesModule } from './support-messages/support-messages.module.js';
import { JobsMonitorService } from './jobs/services/jobs-monitor.service.js';
import { AuthModule } from './auth/auth.module.js';
import { configValidationSchema } from './config/config.validation.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: configValidationSchema,
    }),
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
    AuthModule,
    StorageModule,
    UploadsModule,
    RestaurantsModule,
    DishesModule,
    OrdersModule,
    SupportMessagesModule,
  ],
  controllers: [AppController],
  providers: [AppService, OrdersGateway, JobsMonitorService],
})
export class AppModule {}

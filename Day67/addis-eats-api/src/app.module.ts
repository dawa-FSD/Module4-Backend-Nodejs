import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { StorageModule } from './common/storage/storage.module.js';
import { UploadsModule } from './upload/uploads.module.js';
import { RestaurantsModule } from './common/restaurants/restaurants.module.js';
import { DishesModule } from './dishes/dishes.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { OrdersGateway } from './gateway/orders.gateway.js';
import { SupportMessagesModule } from './support-messages/support-messages.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
    StorageModule,
    UploadsModule,
    RestaurantsModule,
    DishesModule,
    OrdersModule,
    OrdersModule,
    SupportMessagesModule,
  ],
  controllers: [AppController],
  providers: [AppService, OrdersGateway],
})
export class AppModule {}

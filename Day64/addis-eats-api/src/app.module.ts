import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { StorageModule } from './common/storage/storage.module.js';
import { UploadsModule } from './upload/uploads.module.js';
import { RestaurantsModule } from './common/restaurants/restaurants.module.js';
import { DishesModule } from './dishes/dishes.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '15m',
        },
      }),
    }),

    StorageModule,
    UploadsModule,
    RestaurantsModule,
    DishesModule,
  ],
})
export class AppModule {}

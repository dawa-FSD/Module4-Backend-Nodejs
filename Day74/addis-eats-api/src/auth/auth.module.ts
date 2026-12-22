import { Module } from '@nestjs/common';

import { UsersModule } from './users.module.js';
import { PasswordService } from './password.service.js';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [PasswordService, AuthService],
  exports: [PasswordService, AuthService, UsersModule],
})
export class AuthModule {}

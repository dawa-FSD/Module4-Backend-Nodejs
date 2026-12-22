
import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { UsersService } from './users.service.js';
import { PasswordService } from './password.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const role = dto.role;

    if (role === 'restaurant' && !dto.restaurantId) {
      throw new BadRequestException(
        'Restaurant ID is required for restaurant accounts',
      );
    }

    if (role !== 'restaurant' && dto.restaurantId !== undefined) {
      throw new BadRequestException(
        'Only restaurant accounts can have a restaurant ID',
      );
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    const user = this.usersService.create({
      name: dto.name.trim(),
      email: dto.email.trim().toLowerCase(),
      passwordHash,
      role,
      ...(role === 'restaurant'
        ? { restaurantId: dto.restaurantId }
        : {}),
    });

    const { passwordHash: _passwordHash, ...safeUser } = user;

    return {
      message: 'Registration successful',
      user: safeUser,
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordIsValid = await this.passwordService.verify(
      dto.password,
      user.passwordHash,
    );

    if (!passwordIsValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const permissions =
      user.role === 'restaurant' ? ['manage'] : [];

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      permissions,
      restaurantId: user.restaurantId,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    const { passwordHash: _passwordHash, ...safeUser } = user;

    return {
      message: 'Login successful',
      accessToken,
      tokenType: 'Bearer',
      expiresIn: '15m',
      user: safeUser,
    };
  }

  me(userId: number) {
    const user = this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const { passwordHash: _passwordHash, ...safeUser } = user;

    return safeUser;
  }
}

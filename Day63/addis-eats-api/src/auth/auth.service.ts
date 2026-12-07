import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.interface';
import { UserDto } from '../users/user.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { TokenPairDto } from './dto/token-pair.dto';
import { JwtPayload } from './dto/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<UserDto> {
    const existing = await this.users.findByEmail(dto.email);

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });

    const user = await this.users.create({
      email: dto.email,
      passwordHash,
    });

    return new UserDto(user);
  }

  async login(dto: LoginDto): Promise<TokenPairDto> {
    const user = await this.users.findByEmail(dto.email);

    const valid =
      !!user && (await argon2.verify(user.passwordHash, dto.password));

    if (!valid || !user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.issueTokens(user);
  }

  async refresh(userId: number, presentedToken: string): Promise<TokenPairDto> {
    const user = await this.users.findById(userId);

    const valid =
      !!user?.refreshHash &&
      (await argon2.verify(user.refreshHash, presentedToken));

    if (!valid || !user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return this.issueTokens(user);
  }

  async getProfile(userId: number): Promise<UserDto> {
    const user = await this.users.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return new UserDto(user);
  }

  async logout(userId: number): Promise<{ message: string }> {
    await this.users.setRefreshHash(userId, null);
    return { message: 'Logged out. The refresh token has been revoked.' };
  }

  async verifyRefreshToken(token: string): Promise<number> {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: number }>(token, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        algorithms: ['HS256'],
      });
      return payload.sub;
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async issueTokens(user: User): Promise<TokenPairDto> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: '15m',
        algorithm: 'HS256',
        issuer: 'addis-eats',
      }),
      this.jwt.signAsync(
        { sub: user.id },
        {
          secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
          expiresIn: '7d',
          algorithm: 'HS256',
          issuer: 'addis-eats',
        },
      ),
    ]);

    const refreshHash = await argon2.hash(refreshToken, {
      type: argon2.argon2id,
    });

    await this.users.setRefreshHash(user.id, refreshHash);

    return { accessToken, refreshToken };
  }
}

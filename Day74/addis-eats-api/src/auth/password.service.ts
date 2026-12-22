import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');

    const derivedKey = (await scrypt(
      password,
      salt,
      64,
    )) as Buffer;

    return `${salt}:${derivedKey.toString('hex')}`;
  }

  async verify(
    password: string,
    storedHash: string,
  ): Promise<boolean> {
    const [salt, key] = storedHash.split(':');

    if (!salt || !key || !/^[a-f0-9]{128}$/i.test(key)) {
      return false;
    }

    const derivedKey = (await scrypt(
      password,
      salt,
      64,
    )) as Buffer;

    const storedKey = Buffer.from(key, 'hex');

    if (derivedKey.length !== storedKey.length) {
      throw new InternalServerErrorException(
        'Invalid password hash configuration',
      );
    }

    return timingSafeEqual(derivedKey, storedKey);
  }
}

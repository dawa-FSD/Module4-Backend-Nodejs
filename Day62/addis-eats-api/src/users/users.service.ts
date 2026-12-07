import { Injectable } from '@nestjs/common';
import { CreateUserInput, User } from './user.interface';

@Injectable()
export class UsersService {
  private readonly users: User[] = [];
  private nextId = 1;

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }

  async findById(id: number): Promise<User | undefined> {
    return this.users.find((user) => user.id === id);
  }

  async create(input: CreateUserInput): Promise<User> {
    const user: User = {
      id: this.nextId++,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      roles: ['customer'],
      refreshHash: null,
    };

    this.users.push(user);
    return user;
  }

  async setRefreshHash(id: number, hash: string | null): Promise<void> {
    const user = await this.findById(id);

    if (user) {
      user.refreshHash = hash;
    }
  }
}

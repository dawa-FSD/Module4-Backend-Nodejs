import { ConflictException, Injectable } from '@nestjs/common';

import { User } from './entities/user.interface.js';

@Injectable()
export class UsersService {
  private readonly users: User[] = [];
  private nextId = 1;

  create(
    data: Omit<User, 'id' | 'createdAt'>,
  ): User {
    const existingUser = this.findByEmail(data.email);

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const user: User = {
      id: this.nextId++,
      ...data,
      createdAt: new Date(),
    };

    this.users.push(user);

    return user;
  }

  findByEmail(email: string): User | undefined {
    return this.users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }

  findById(id: number): User | undefined {
    return this.users.find((user) => user.id === id);
  }

  findAll(): Omit<User, 'passwordHash'>[] {
    return this.users.map(({ passwordHash, ...user }) => user);
  }
}

import type { AuthUser } from '../auth/auth-user.interface.js';
import type { Order } from './order.interface.js';

export class OrderPolicy {
  static can(user: AuthUser, order: Order): boolean {
    return user.role === 'admin' || order.owner.id === user.id;
  }
}

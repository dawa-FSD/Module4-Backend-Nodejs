
export type UserRole =
  | 'customer'
  | 'courier'
  | 'restaurant'
  | 'staff';

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  restaurantId?: number;
  createdAt: Date;
}

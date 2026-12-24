export type OrderStatus =
  | 'PENDING'
  | 'PREPARING'
  | 'ON_THE_WAY'
  | 'DELIVERED'
  | 'CANCELLED';

export type OrderRole =
  | 'customer'
  | 'restaurant'
  | 'courier'
  | 'staff';

export interface Transition {
  to: OrderStatus;
  roles: OrderRole[];
}

export const TRANSITIONS: Record<OrderStatus, Transition[]> = {
  PENDING: [
    { to: 'PREPARING', roles: ['restaurant'] },
    { to: 'CANCELLED', roles: ['customer', 'restaurant'] },
  ],
  PREPARING: [
    { to: 'ON_THE_WAY', roles: ['courier'] },
    { to: 'CANCELLED', roles: ['restaurant'] },
  ],
  ON_THE_WAY: [
    { to: 'DELIVERED', roles: ['courier'] },
  ],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: OrderRole,
): boolean {
  if (role === 'staff') return true;

  return TRANSITIONS[from].some(
    (transition) =>
      transition.to === to && transition.roles.includes(role),
  );
}

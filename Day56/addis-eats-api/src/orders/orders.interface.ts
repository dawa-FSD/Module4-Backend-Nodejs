export const AREAS = ['Bole', 'Kazanchis', 'Piassa', 'CMC'] as const;

export type Area = (typeof AREAS)[number];

export const ORDER_STATUSES = [
  'PENDING',
  'PREPARING',
  'READY',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  readonly id: number;
  customer: string;
  area: Area;
  status: OrderStatus;
  restaurantId: number;
  totalSantim: number;
}

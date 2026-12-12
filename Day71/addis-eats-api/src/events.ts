import type { Order } from './orders/order.interface.js';

export interface OrderStatusChangedEvent {
  order: Order;
  changedBy: number;
}

export const ORDER_STATUS_CHANGED = 'order.status.changed';

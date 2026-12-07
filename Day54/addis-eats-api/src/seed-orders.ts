import type { Order } from './orders/order.types';

export const seedOrders: Order[] = [
  {
    id: 1,
    customer: 'Abebe Kebede',
    area: 'Bole',
    status: 'Pending',
    dishes: [],
    totalSantim: 45000,
    telebirrPhone: '0912345678',
  },
  {
    id: 2,
    customer: 'Dawit Tadesse',
    area: 'Piassa',
    status: 'Confirmed',
    dishes: [],
    totalSantim: 35000,
  },
  {
    id: 3,
    customer: 'Meron Alemu',
    area: 'Kazanchis',
    status: 'Preparing',
    dishes: [],
    totalSantim: 60000,
  },
];

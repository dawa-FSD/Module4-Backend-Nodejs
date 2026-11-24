export type Area = 'Bole' | 'Piassa' | 'Kazanchis';

export type OrderStatus =
  'Pending' | 'Confirmed' | 'Preparing' | 'Delivered' | 'Cancelled';

export interface Dish {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  name: string;
  phone: string;
  area: Area;
  dishes: Dish[];
  status: OrderStatus;
  total: number;
}

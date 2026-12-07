export interface Order {
  id: number;
  owner: {
    id: number;
    name: string;
    email: string;
  };
  restaurantName: string;
  lines: {
    quantity: number;
    name: string;
    priceSantim: number;
  }[];
  totalSantim: number;
  area: string;
  status?: string;
}

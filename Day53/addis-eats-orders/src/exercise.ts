// ==========================================
// DAY 53 - LANGUAGE FUNDAMENTALS II
// ADDIS EATS - EXERCISES 1 TO 5
// ==========================================

// ==========================================
// EXERCISE 1: FUNCTION RETURN TYPES
// ==========================================

console.log('\n===== EXERCISE 1 =====');

// Function 1: Restaurant name
function getRestaurantName(): string {
  return 'Addis Eats';
}

// Function 2: Dish price
function getDishPrice(): number {
  return 350;
}

// Function 3: Order availability
function isOrderAvailable(): boolean {
  return true;
}

// Calculate total price of three dishes
function calculateTotal(
  price1: number,
  price2: number,
  price3: number,
): number {
  return price1 + price2 + price3;
}

console.log(getRestaurantName());
console.log(getDishPrice());
console.log(isOrderAvailable());
console.log('Total:', calculateTotal(350, 200, 400));

// ==========================================
// EXERCISE 2: THREE WAYS TO WRITE A FUNCTION
// ==========================================

console.log('\n===== EXERCISE 2 =====');

// Way 1: Function declaration

function deliveryFee1(area: string): number {
  return area === 'Bole' ? 4000 : 6000;
}

// Way 2: Arrow function with a type alias

type FeeRule = (area: string) => number;

const deliveryFee2: FeeRule = (area) => {
  return area === 'Bole' ? 4000 : 6000;
};

// Way 3: Class method

class DeliveryService {
  deliveryFee3(area: string): number {
    return area === 'Bole' ? 4000 : 6000;
  }
}

const delivery = new DeliveryService();

console.log(deliveryFee1('Bole'));
console.log(deliveryFee2('Piassa'));
console.log(delivery.deliveryFee3('Megenagna'));

// ==========================================
// EXERCISE 3: MAP AND RECORD
// ==========================================

console.log('\n===== EXERCISE 3 =====');

// Define Area

type Area = 'Bole' | 'Kazanchis' | 'Piassa' | 'Megenagna';

// Define Order

interface Order {
  id: number;
  customer: string;
  area: Area;
  total: number;
}

// Map: Store orders using ID as key

const orderMap = new Map<number, Order>();

orderMap.set(1001, {
  id: 1001,
  customer: 'Dawa',
  area: 'Bole',
  total: 1500,
});

orderMap.set(1002, {
  id: 1002,
  customer: 'Abebe',
  area: 'Piassa',
  total: 2000,
});

orderMap.set(1003, {
  id: 1003,
  customer: 'Hana',
  area: 'Kazanchis',
  total: 2500,
});

orderMap.set(1004, {
  id: 1004,
  customer: 'Mekdes',
  area: 'Megenagna',
  total: 1800,
});

orderMap.set(1005, {
  id: 1005,
  customer: 'Kebede',
  area: 'Bole',
  total: 3000,
});

// Get order

console.log('Order 1001:', orderMap.get(1001));

// Count orders

console.log('Total orders:', orderMap.size);

// Record: Store delivery fees

const feeByArea: Record<Area, number> = {
  Bole: 4000,
  Kazanchis: 6000,
  Piassa: 6000,
  Megenagna: 6000,
};

console.log('Bole delivery fee:', feeByArea.Bole);

console.log('All delivery fees:', feeByArea);

// ==========================================
// EXERCISE 4: GENERIC GROUP BY
// ==========================================

console.log('\n===== EXERCISE 4 =====');

function groupBy<T, K extends keyof T>(items: T[], key: K): Map<T[K], T[]> {
  const result = new Map<T[K], T[]>();

  for (const item of items) {
    const value = item[key];

    const group = result.get(value) ?? [];

    group.push(item);

    result.set(value, group);
  }

  return result;
}

// Twelve seed orders

const seedOrders: Order[] = [
  { id: 1, customer: 'Dawa', area: 'Bole', total: 1500 },
  { id: 2, customer: 'Abebe', area: 'Piassa', total: 2000 },
  { id: 3, customer: 'Hana', area: 'Bole', total: 2500 },
  { id: 4, customer: 'Mekdes', area: 'Kazanchis', total: 1800 },
  { id: 5, customer: 'Kebede', area: 'Megenagna', total: 3000 },
  { id: 6, customer: 'Sara', area: 'Bole', total: 2200 },
  { id: 7, customer: 'Yonas', area: 'Piassa', total: 1700 },
  { id: 8, customer: 'Meron', area: 'Kazanchis', total: 2800 },
  { id: 9, customer: 'Dani', area: 'Megenagna', total: 1900 },
  { id: 10, customer: 'Rahel', area: 'Bole', total: 3500 },
  { id: 11, customer: 'Samuel', area: 'Piassa', total: 2100 },
  { id: 12, customer: 'Liya', area: 'Kazanchis', total: 2600 },
];

// Group orders by area

const groupedOrders = groupBy(seedOrders, 'area');

for (const [area, orders] of groupedOrders) {
  console.log(`\nArea: ${area}`);

  for (const order of orders) {
    console.log(order.customer, order.total);
  }
}

// ==========================================
// EXERCISE 5: CUSTOM ERROR
// ==========================================

console.log('\n===== EXERCISE 5 =====');

// Custom Error class

class OrderNotFoundError extends Error {
  constructor(public readonly orderId: number) {
    super(`Order ${orderId} not found`);

    this.name = 'OrderNotFoundError';
  }
}

// Find order function

function findOrder(id: number): Order {
  const order = seedOrders.find((item) => item.id === id);

  if (!order) {
    throw new OrderNotFoundError(id);
  }

  return order;
}

// Handle the error using instanceof

try {
  const order = findOrder(100);

  console.log('Order found:', order);
} catch (err) {
  if (err instanceof OrderNotFoundError) {
    console.log('Custom Error:', err.message);

    console.log('Order ID:', err.orderId);
  } else if (err instanceof Error) {
    console.log('Error:', err.message);
  } else {
    console.log('Unknown error:', String(err));
  }
}

console.log('\n===== DAY 53 COMPLETED =====');

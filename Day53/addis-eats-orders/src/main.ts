// import { NestFactory } from '@nestjs/core';
// import { AppModule, ObserveInstrument } from './app.module';

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule, {
//     instrument: ObserveInstrument,
//   });
//   await app.listen(process.env.PORT ?? 3000);
// }
// void bootstrap();
import {
  InMemoryOrderRepository,
  OrderService,
  type Order,
  PaymentDeclinedError,
} from './orders';

const orders: Order[] = [
  {
    id: 1,
    name: 'Abebe',
    phone: '0912345678',
    area: 'Bole',
    dishes: [
      {
        id: 1,
        name: 'Doro Wat',
        price: 450,
        quantity: 2,
      },
    ],
    status: 'Pending',
    total: 900,
  },
  {
    id: 2,
    name: 'Kebede',
    phone: '0912345679',
    area: 'Piassa',
    dishes: [
      {
        id: 2,
        name: 'Tibs',
        price: 380,
        quantity: 1,
      },
    ],
    status: 'Confirmed',
    total: 380,
  },
];

const repository = new InMemoryOrderRepository(orders);

const service = new OrderService(repository);

console.log('All Orders:', repository.all());

console.log('Find Order:', service.find(1));

console.log('Delivery Fees:', service.feesByArea());

console.log('Customer Names:', service.summarise('name'));

console.log('Order Status:', service.summarise('status'));

try {
  service.find(100);
} catch (error) {
  if (error instanceof Error) {
    console.log(error.message);
  }
}

try {
  throw new PaymentDeclinedError('0912345678', 'Insufficient balance');
} catch (error) {
  if (error instanceof PaymentDeclinedError) {
    console.log(error.message);
  }
}

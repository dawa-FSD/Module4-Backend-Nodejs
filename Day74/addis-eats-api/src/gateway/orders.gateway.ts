import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';

import { JwtService } from '@nestjs/jwt';
import { OnEvent } from '@nestjs/event-emitter';
import { Logger } from '@nestjs/common';

import type { Server, Socket } from 'socket.io';
import type { AuthUser } from '../auth/auth-user.interface.js';
import type { Order } from '../orders/order.interface.js';

import { OrdersService } from '../orders/orders.service.js';
import { OrderPolicy } from '../orders/order.policy.js';
import { ORDER_STATUS_CHANGED } from '../events.js';

interface JwtPayload {
  sub: number;
  email: string;
  role?: string;
  permissions?: string[];
  restaurantId?: number;
}

interface OrderStatusChangedEvent {
  order: Order & { status?: string };
  changedBy: number;
}

type AuthenticatedSocket = Socket & {
  data: {
    user?: AuthUser & { restaurantId?: number };
  };
};

@WebSocketGateway({
  namespace: '/orders',
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
  },
})
export class OrdersGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(OrdersGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly ordersService: OrdersService,
  ) {}

  async handleConnection(client: AuthenticatedSocket): Promise<void> {
    try {
      const token =
        client.handshake.auth?.token ??
        client.handshake.headers.authorization?.replace(/^Bearer\s+/i, '');

      if (!token) {
        throw new Error('Missing token');
      }

      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);

      const user: AuthUser & { restaurantId?: number } = {
        id: payload.sub,
        email: payload.email,
        role: payload.role ?? 'user',
        permissions: payload.permissions ?? [],
        restaurantId: payload.restaurantId,
      };

      client.data.user = user;

      await client.join(`user:${user.id}`);

      if (user.role === 'restaurant' && user.restaurantId) {
        await client.join(`restaurant:${user.restaurantId}`);
      }

      this.logger.log(`Socket connected: user ${user.id}, socket ${client.id}`);
    } catch (error) {
      this.logger.warn(
        `Socket rejected: ${error instanceof Error ? error.message : 'invalid authentication'}`,
      );

      client.disconnect(true);
    }
  }

  handleDisconnect(client: AuthenticatedSocket): void {
    this.logger.log(`Socket disconnected: ${client.id}`);
  }

  @SubscribeMessage('watchOrder')
  async watchOrder(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() payload: { orderId: number },
  ): Promise<{ event: string; orderId: number }> {
    const user = client.data.user;
    const orderId = Number(payload?.orderId);

    this.logger.log(
      `watchOrder received: user=${user?.id}, orderId=${orderId}`,
    );

    if (!user || !Number.isInteger(orderId) || orderId < 1) {
      throw new WsException('Invalid user or order ID');
    }

    const order = this.ordersService.findOne(orderId);

    if (!order) {
      this.logger.warn(`Order ${orderId} not found`);
      throw new WsException('Order not found');
    }

    if (!OrderPolicy.can(user, order)) {
      this.logger.warn(
        `User ${user.id} is not allowed to watch order ${orderId}`,
      );
      throw new WsException('Unable to watch this order');
    }

    await client.join(`order:${order.id}`);

    this.logger.log(`User ${user.id} is now watching order ${order.id}`);

    return {
      event: 'order:watching',
      orderId: order.id,
    };
  }

  @OnEvent(ORDER_STATUS_CHANGED)
  handleOrderStatusChanged(event: OrderStatusChangedEvent): void {
    this.logger.log(
      `Broadcasting status update for order ${event.order.id}: ${event.order.status}`,
    );

    this.server.to(`order:${event.order.id}`).emit('order:status', event.order);
  }
}

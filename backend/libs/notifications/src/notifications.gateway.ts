import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } })
export class NotificationsGateway {
  @WebSocketServer()
  server!: Server;

  notifyUser(userId: string, notification: { id: string; title: string; body?: string; type: string; link?: string; createdAt: Date }): void {
    this.server?.emit(`notification:${userId}`, notification);
  }

  notifyAdmins(notification: { id: string; title: string; body?: string; type: string; link?: string; createdAt: Date }): void {
    this.server?.emit('notification:admin', notification);
  }
}

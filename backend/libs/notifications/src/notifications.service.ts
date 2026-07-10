import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: NotificationsGateway,
  ) {}

  async create(userId: string, title: string, body?: string, type = 'info', link?: string) {
    const notification = await this.prisma.notification.create({
      data: { userId, title, body, type, link },
    });
    this.gateway.notifyUser(userId, {
      id: notification.id,
      title: notification.title,
      body: notification.body ?? undefined,
      type: notification.type,
      link: notification.link ?? undefined,
      createdAt: notification.createdAt,
    });
    return notification;
  }

  async createForAdmins(title: string, body?: string, type = 'info', link?: string) {
    const admins = await this.prisma.user.findMany({ where: { role: 'admin' } });
    const notifications = await Promise.all(
      admins.map(a => this.prisma.notification.create({
        data: { userId: a.id, title, body, type, link },
      }))
    );
    for (const n of notifications) {
      const payload = {
        id: n.id,
        title: n.title,
        body: n.body ?? undefined,
        type: n.type,
        link: n.link ?? undefined,
        createdAt: n.createdAt,
      };
      this.gateway.notifyUser(n.userId, payload);
      this.gateway.notifyAdmins(payload);
    }
    return notifications;
  }

  async findByUser(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async unreadCount(userId: string) {
    return this.prisma.notification.count({ where: { userId, read: false } });
  }

  async markAsRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }
}

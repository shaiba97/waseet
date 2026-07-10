import { Injectable } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';

export interface EntityEvent {
  domain: 'courses' | 'categories' | 'curriculum' | 'subscriptions' | 'subscription-plans' | 'bank-accounts' | 'currency-rates' | 'enrollments' | 'progress' | 'users' | 'lessons' | 'notifications';
  action: 'created' | 'updated' | 'deleted';
  entityId: string;
}

@Injectable()
export class EventBridgeService {
  constructor(private readonly gateway: NotificationsGateway) {}

  emit(event: EntityEvent): void {
    this.gateway.server?.emit('entity:change', event);
  }
}
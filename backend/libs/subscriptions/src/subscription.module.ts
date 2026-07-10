import { Module } from '@nestjs/common';
import { PrismaModule } from '@app/prisma';
import { NotificationsModule } from '@app/notifications';
import { SubscriptionPlansController } from './subscription-plans.controller';
import { SubscriptionPlansService } from './subscription-plans.service';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';
import { StudentPlansController } from './student-plans.controller';
import { AdminSubscriptionsController } from './admin-subscriptions.controller';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [
    SubscriptionPlansController,
    SubscriptionsController,
    StudentPlansController,
    AdminSubscriptionsController,
  ],
  providers: [SubscriptionPlansService, SubscriptionsService],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}

import { Module } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { EnrollmentsController } from './enrollments.controller';
import { ActiveSubscriptionGuard } from './active-subscription.guard';
import { NotificationsModule } from '@app/notifications';

@Module({
  imports: [NotificationsModule],
  controllers: [EnrollmentsController],
  providers: [EnrollmentsService, ActiveSubscriptionGuard],
  exports: [EnrollmentsService, ActiveSubscriptionGuard],
})
export class EnrollmentsModule {}

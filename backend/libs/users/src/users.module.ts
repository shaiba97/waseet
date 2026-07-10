import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { EnrollmentsModule } from '@app/enrollments';
import { ProgressModule } from '@app/progress';
import { SubscriptionsModule } from '@app/subscriptions';
import { NotificationsModule } from '@app/notifications';

@Module({
  imports: [EnrollmentsModule, ProgressModule, SubscriptionsModule, NotificationsModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@app/prisma';
import { AuthModule } from '@app/auth';
import { UsersModule } from '@app/users';
import { CoursesModule } from '@app/courses';
import { EnrollmentsModule } from '@app/enrollments';
import { ProgressModule } from '@app/progress';
import { SubscriptionsModule } from '@app/subscriptions';
import { BankAccountsModule } from '@app/bank-accounts';
import { CurrencyRatesModule } from '@app/currency-rates';
import { NotificationsModule } from '@app/notifications';
import { CategoriesModule } from '@app/categories';
import { CurriculumModule } from '@app/curriculum';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    CoursesModule,
    EnrollmentsModule,
    ProgressModule,
    SubscriptionsModule,
    BankAccountsModule,
    CategoriesModule,
    CurriculumModule,
    CurrencyRatesModule,
    NotificationsModule,
  ],
})
export class AppModule {}

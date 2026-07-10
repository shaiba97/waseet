import { Module } from '@nestjs/common';
import { PrismaModule } from '@app/prisma';
import { CurrencyRatesService } from './currency-rates.service';
import { CurrencyRatesController } from './currency-rates.controller';
import { StudentRatesController } from './student-rates.controller';
import { NotificationsModule } from '@app/notifications';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [CurrencyRatesController, StudentRatesController],
  providers: [CurrencyRatesService],
  exports: [CurrencyRatesService],
})
export class CurrencyRatesModule {}

import { Module } from '@nestjs/common';
import { BankAccountsController } from './bank-accounts.controller';
import { StudentBankAccountsController } from './student-bank-accounts.controller';
import { BankAccountsService } from './bank-accounts.service';
import { NotificationsModule } from '@app/notifications';

@Module({
  imports: [NotificationsModule],
  controllers: [BankAccountsController, StudentBankAccountsController],
  providers: [BankAccountsService],
  exports: [BankAccountsService],
})
export class BankAccountsModule {}

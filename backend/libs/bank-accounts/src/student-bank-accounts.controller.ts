import { Controller, Get } from '@nestjs/common';
import { BankAccountsService } from './bank-accounts.service';

@Controller('student/bank-accounts')
export class StudentBankAccountsController {
  constructor(private readonly bankAccountsService: BankAccountsService) {}

  @Get()
  async findAll() {
    return this.bankAccountsService.findActive();
  }
}

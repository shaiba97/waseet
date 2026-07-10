import { Controller, Get } from '@nestjs/common';
import { CurrencyRatesService } from './currency-rates.service';

@Controller('currency-rates')
export class StudentRatesController {
  constructor(private readonly ratesService: CurrencyRatesService) {}

  @Get('current')
  async findCurrent() {
    return this.ratesService.findCurrent();
  }
}

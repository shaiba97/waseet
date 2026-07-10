import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { CurrencyRatesService } from './currency-rates.service';
import { CreateRateDto } from './dto';
import { JwtAuthGuard, Roles } from '@app/auth';

@UseGuards(JwtAuthGuard)
@Roles('admin')
@Controller('admin/currency-rates')
export class CurrencyRatesController {
  constructor(private readonly ratesService: CurrencyRatesService) {}

  @Get('current')
  async findCurrent() {
    return this.ratesService.findCurrent();
  }

  @Get()
  async findAll() {
    return this.ratesService.findAll();
  }

  @Post()
  async create(@Body() dto: CreateRateDto) {
    return this.ratesService.create(dto);
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { CreateRateDto } from './dto';

@Injectable()
export class CurrencyRatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async findCurrent() {
    const rate = await this.prisma.currencyRate.findFirst({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    });
    return rate ?? { id: null, usdToSdg: 0, active: false };
  }

  async findAll() {
    return this.prisma.currencyRate.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateRateDto) {
    await this.prisma.currencyRate.updateMany({
      where: { active: true },
      data: { active: false },
    });
    const rate = await this.prisma.currencyRate.create({
      data: { usdToSdg: dto.usdToSdg, active: true },
    });
    await this.entityEvents.emit({ domain: 'currency-rates', action: 'created', entityId: rate.id });
    return rate;
  }
}

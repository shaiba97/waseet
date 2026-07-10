import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { CreatePlanDto, UpdatePlanDto } from './dto';

@Injectable()
export class SubscriptionPlansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async findAll() {
    return this.prisma.subscriptionPlan.findMany({ orderBy: { price: 'asc' } });
  }

  async create(dto: CreatePlanDto) {
    const plan = await this.prisma.subscriptionPlan.create({
      data: {
        name: dto.name,
        durationDays: dto.durationDays,
        price: dto.price,
        currency: dto.currency ?? 'USD',
        active: dto.active ?? true,
      },
    });
    await this.entityEvents.emit({ domain: 'subscription-plans', action: 'created', entityId: plan.id });
    return plan;
  }

  async update(id: string, dto: UpdatePlanDto) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException('Subscription plan not found');
    const updated = await this.prisma.subscriptionPlan.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'subscription-plans', action: 'updated', entityId: id });
    return updated;
  }

  async remove(id: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException('Subscription plan not found');
    const updated = await this.prisma.subscriptionPlan.update({ where: { id }, data: { active: false } });
    await this.entityEvents.emit({ domain: 'subscription-plans', action: 'deleted', entityId: id });
    return updated;
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { CreateBankAccountDto, UpdateBankAccountDto } from './dto';

@Injectable()
export class BankAccountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async create(dto: CreateBankAccountDto) {
    const account = await this.prisma.bankAccount.create({ data: dto });
    await this.entityEvents.emit({ domain: 'bank-accounts', action: 'created', entityId: account.id });
    return account;
  }

  async findAll() {
    return this.prisma.bankAccount.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findActive() {
    return this.prisma.bankAccount.findMany({
      where: { active: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findById(id: string) {
    const account = await this.prisma.bankAccount.findUnique({ where: { id } });
    if (!account) throw new NotFoundException('Bank account not found');
    return account;
  }

  async update(id: string, dto: UpdateBankAccountDto) {
    await this.findById(id);
    const account = await this.prisma.bankAccount.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'bank-accounts', action: 'updated', entityId: id });
    return account;
  }

  async remove(id: string) {
    await this.findById(id);
    await this.prisma.bankAccount.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'bank-accounts', action: 'deleted', entityId: id });
  }
}

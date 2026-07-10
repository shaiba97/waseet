import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import * as bcrypt from 'bcrypt';
import type { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async create(dto: CreateUserDto) {
    const hashed = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashed,
        fullName: dto.fullName,
        role: dto.role ?? 'student',
      },
    });
    await this.entityEvents.emit({ domain: 'users', action: 'created', entityId: user.id });
    return user;
  }

  async findAll() {
    return this.prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async update(id: string, data: Record<string, unknown>) {
    const user = await this.prisma.user.update({ where: { id }, data });
    await this.entityEvents.emit({ domain: 'users', action: 'updated', entityId: id });
    return user;
  }

  async remove(id: string) {
    await this.prisma.user.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'users', action: 'deleted', entityId: id });
  }
}

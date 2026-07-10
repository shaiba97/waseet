import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { CreateEnrollmentDto, UpdateEnrollmentDto } from './dto/enrollment.dto';

@Injectable()
export class EnrollmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async create(dto: CreateEnrollmentDto & { userId: string }) {
    const enrollment = await this.prisma.enrollment.create({ data: dto as any });
    await this.entityEvents.emit({ domain: 'enrollments', action: 'created', entityId: enrollment.id });
    return enrollment;
  }

  async findByUser(userId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId },
      include: { course: true },
    });
  }

  async findByCourse(courseId: string) {
    return this.prisma.enrollment.findMany({
      where: { courseId },
      include: { user: true },
    });
  }

  async update(id: string, dto: UpdateEnrollmentDto) {
    const enrollment = await this.prisma.enrollment.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'enrollments', action: 'updated', entityId: id });
    return enrollment;
  }

  async remove(id: string) {
    await this.prisma.enrollment.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'enrollments', action: 'deleted', entityId: id });
  }
}

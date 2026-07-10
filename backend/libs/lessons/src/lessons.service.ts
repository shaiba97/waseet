import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';

@Injectable()
export class LessonsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async create(dto: CreateLessonDto) {
    const lesson = await this.prisma.lesson.create({ data: dto });
    await this.entityEvents.emit({ domain: 'lessons', action: 'created', entityId: lesson.id });
    return lesson;
  }

  async findByCourse(courseId: string) {
    return this.prisma.lesson.findMany({
      where: { section: { courseId } },
      orderBy: { order: 'asc' },
    });
  }

  async findById(id: string) {
    return this.prisma.lesson.findUnique({
      where: { id },
      include: { items: { orderBy: { order: 'asc' } }, descriptions: { orderBy: { order: 'asc' } }, resources: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async update(id: string, dto: UpdateLessonDto) {
    const lesson = await this.prisma.lesson.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'lessons', action: 'updated', entityId: id });
    return lesson;
  }

  async remove(id: string) {
    await this.prisma.lesson.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'lessons', action: 'deleted', entityId: id });
  }
}

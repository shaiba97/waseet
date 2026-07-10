import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { UpdateProgressDto } from './dto/progress.dto';

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async upsert(userId: string, lessonId: string, dto: UpdateProgressDto) {
    const progress = await this.prisma.progress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId, ...dto },
      update: dto,
    });
    await this.entityEvents.emit({ domain: 'progress', action: 'updated', entityId: progress.id });
    return progress;
  }

  async findByUserAndCourse(userId: string, courseId: string) {
    return this.prisma.progress.findMany({
      where: { userId, lesson: { section: { courseId } } },
      include: { lesson: true },
    });
  }

  async findOne(userId: string, lessonId: string) {
    return this.prisma.progress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
  }

  async findByUser(userId: string) {
    return this.prisma.progress.findMany({
      where: { userId },
      include: {
        lesson: {
          include: {
            section: {
              include: { course: { select: { id: true, title: true } } },
            },
          },
        },
      },
    });
  }

  async getCourseProgress(userId: string, courseId: string) {
    const lessons = await this.prisma.lesson.findMany({
      where: { section: { courseId } },
      select: { id: true },
    });

    const progress = await this.prisma.progress.findMany({
      where: { userId, lessonId: { in: lessons.map(l => l.id) } },
    });

    const completed = progress.filter(p => p.completed).length;
    return {
      totalLessons: lessons.length,
      completedLessons: completed,
      percentage: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
      progress,
    };
  }
}

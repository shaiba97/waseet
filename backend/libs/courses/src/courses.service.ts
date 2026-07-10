import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { CreateCourseDto, UpdateCourseDto, CreateObjectiveDto, UpdateObjectiveDto } from './dto/course.dto';

@Injectable()
export class CoursesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async #videoMinutes(): Promise<Map<string, number>> {
    const rows: { course_id: string; total_seconds: bigint }[] = await this.prisma.$queryRaw`
      SELECT c.id as course_id, COALESCE(SUM(li.duration), 0) as total_seconds
      FROM "courses" c
      LEFT JOIN "sections" s ON s.course_id = c.id
      LEFT JOIN "lessons" l ON l.section_id = s.id
      LEFT JOIN "lesson_items" li ON li.lesson_id = l.id AND li.kind = 'video'
      GROUP BY c.id
    `;
    return new Map(rows.map(r => [r.course_id, Math.round(Number(r.total_seconds) / 60)]));
  }

  async create(dto: CreateCourseDto) {
    const course = await this.prisma.course.create({
      data: {
        title: dto.title,
        subtitle: dto.subtitle,
        description: dto.description,
        instructorId: dto.instructorId,
        thumbnailUrl: dto.thumbnailUrl,
        categoryId: dto.categoryId,
        subcategoryId: dto.subcategoryId,
        subjectId: dto.subjectId,
        gradeId: dto.gradeId,
        levelId: dto.levelId,
        gradeSubjectId: dto.gradeSubjectId,
        published: dto.published,
        durationMinutes: dto.durationMinutes,
      },
      include: { category: true, subcategory: true, subject: true, grade: true, level: true, gradeSubject: true, _count: { select: { sections: true } } },
    });
    await this.entityEvents.emit({ domain: 'courses', action: 'created', entityId: course.id });
    return course;
  }

  async findAll(search?: string, categoryId?: string, levelId?: string, gradeId?: string) {
    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { subtitle: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (levelId) where.levelId = levelId;
    if (gradeId) where.gradeId = gradeId;
    const courses = await this.prisma.course.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: { category: true, subcategory: true, subject: true, grade: true, level: true, gradeSubject: true, _count: { select: { sections: true, objectives: true } } },
    });
    const videoMap = await this.#videoMinutes();
    return courses.map(c => ({ ...c, totalVideoMinutes: videoMap.get(c.id) ?? 0 }));
  }

  async findById(id: string) {
    return this.prisma.course.findUnique({
      where: { id },
      include: { category: true, subcategory: true, subject: true, grade: true, level: true, gradeSubject: true, objectives: { orderBy: { order: 'asc' } }, sections: { orderBy: { order: 'asc' }, include: { lessons: { orderBy: { order: 'asc' }, include: { _count: { select: { items: true, descriptions: true, resources: true } } } } } }, _count: { select: { sections: true } } },
    });
  }

  async update(id: string, dto: UpdateCourseDto) {
    const course = await this.prisma.course.update({
      where: { id },
      data: dto,
      include: { category: true, subcategory: true, subject: true },
    });
    await this.entityEvents.emit({ domain: 'courses', action: 'updated', entityId: id });
    return course;
  }

  async remove(id: string) {
    await this.prisma.course.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'courses', action: 'deleted', entityId: id });
  }

  // --- Objectives ---

  async findObjectives(courseId: string) {
    return this.prisma.courseObjective.findMany({ where: { courseId }, orderBy: { order: 'asc' } });
  }

  async createObjective(courseId: string, dto: CreateObjectiveDto) {
    const max = await this.prisma.courseObjective.findFirst({ where: { courseId }, orderBy: { order: 'desc' } });
    const obj = await this.prisma.courseObjective.create({
      data: { courseId, text: dto.text, order: dto.order ?? (max?.order ?? 0) + 1 },
    });
    await this.entityEvents.emit({ domain: 'courses', action: 'created', entityId: obj.id });
    return obj;
  }

  async updateObjective(id: string, dto: UpdateObjectiveDto) {
    const obj = await this.prisma.courseObjective.findUnique({ where: { id } });
    if (!obj) throw new NotFoundException('Objective not found');
    const updated = await this.prisma.courseObjective.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'courses', action: 'updated', entityId: id });
    return updated;
  }

  async removeObjective(id: string) {
    await this.prisma.courseObjective.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'courses', action: 'deleted', entityId: id });
  }
}

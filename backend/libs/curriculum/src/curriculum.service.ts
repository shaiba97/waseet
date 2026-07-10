import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { CreateSectionDto, UpdateSectionDto, CreateLessonDto, UpdateLessonDto, CreateLessonItemDto, UpdateLessonItemDto, CreateLessonDescriptionDto, UpdateLessonDescriptionDto, CreateLessonResourceDto, UpdateLessonResourceDto } from './dto/curriculum.dto';

@Injectable()
export class CurriculumService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  // --- Sections ---

  async findSections(courseId: string) {
    return this.prisma.section.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
      include: { _count: { select: { lessons: true } } },
    });
  }

  async createSection(dto: CreateSectionDto) {
    const max = await this.prisma.section.findFirst({ where: { courseId: dto.courseId }, orderBy: { order: 'desc' } });
    const section = await this.prisma.section.create({
      data: { courseId: dto.courseId, title: dto.title, order: dto.order ?? (max?.order ?? 0) + 1 },
    });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'created', entityId: section.id });
    return section;
  }

  async updateSection(id: string, dto: UpdateSectionDto) {
    const section = await this.prisma.section.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'updated', entityId: id });
    return section;
  }

  async removeSection(id: string) {
    await this.prisma.section.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'deleted', entityId: id });
  }

  async reorderSections(ids: string[]) {
    await this.prisma.$transaction(ids.map((id, i) =>
      this.prisma.section.update({ where: { id }, data: { order: i + 1 } }),
    ));
  }

  // --- Lessons ---

  async findLessons(sectionId: string) {
    return this.prisma.lesson.findMany({
      where: { sectionId },
      orderBy: { order: 'asc' },
      include: { _count: { select: { items: true, descriptions: true, resources: true } } },
    });
  }

  async findLessonById(id: string) {
    return this.prisma.lesson.findUnique({
      where: { id },
      include: { items: { orderBy: { order: 'asc' } }, descriptions: { orderBy: { order: 'asc' } }, resources: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async createLesson(dto: CreateLessonDto) {
    const max = await this.prisma.lesson.findFirst({ where: { sectionId: dto.sectionId }, orderBy: { order: 'desc' } });
    const lesson = await this.prisma.lesson.create({
      data: { sectionId: dto.sectionId, title: dto.title, type: dto.type, order: dto.order ?? (max?.order ?? 0) + 1 },
    });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'created', entityId: lesson.id });
    return lesson;
  }

  async updateLesson(id: string, dto: UpdateLessonDto) {
    const lesson = await this.prisma.lesson.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'updated', entityId: id });
    return lesson;
  }

  async removeLesson(id: string) {
    await this.prisma.lesson.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'deleted', entityId: id });
  }

  async reorderLessons(ids: string[]) {
    await this.prisma.$transaction(ids.map((id, i) =>
      this.prisma.lesson.update({ where: { id }, data: { order: i + 1 } }),
    ));
  }

  // --- Lesson Items ---

  async createLessonItem(dto: CreateLessonItemDto) {
    const max = await this.prisma.lessonItem.findFirst({ where: { lessonId: dto.lessonId }, orderBy: { order: 'desc' } });
    const item = await this.prisma.lessonItem.create({
      data: { ...dto, order: dto.order ?? (max?.order ?? 0) + 1 },
    });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'created', entityId: item.id });
    return item;
  }

  async updateLessonItem(id: string, dto: UpdateLessonItemDto) {
    const item = await this.prisma.lessonItem.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'updated', entityId: id });
    return item;
  }

  async removeLessonItem(id: string) {
    await this.prisma.lessonItem.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'deleted', entityId: id });
  }

  // --- Lesson Descriptions ---

  async createLessonDescription(dto: CreateLessonDescriptionDto) {
    const max = await this.prisma.lessonDescription.findFirst({ where: { lessonId: dto.lessonId }, orderBy: { order: 'desc' } });
    const desc = await this.prisma.lessonDescription.create({
      data: { ...dto, order: dto.order ?? (max?.order ?? 0) + 1 },
    });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'created', entityId: desc.id });
    return desc;
  }

  async updateLessonDescription(id: string, dto: UpdateLessonDescriptionDto) {
    const desc = await this.prisma.lessonDescription.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'updated', entityId: id });
    return desc;
  }

  async removeLessonDescription(id: string) {
    await this.prisma.lessonDescription.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'deleted', entityId: id });
  }

  // --- Lesson Resources ---

  async createLessonResource(dto: CreateLessonResourceDto) {
    const resource = await this.prisma.lessonResource.create({ data: dto });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'created', entityId: resource.id });
    return resource;
  }

  async updateLessonResource(id: string, dto: UpdateLessonResourceDto) {
    const resource = await this.prisma.lessonResource.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'updated', entityId: id });
    return resource;
  }

  async removeLessonResource(id: string) {
    await this.prisma.lessonResource.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'curriculum', action: 'deleted', entityId: id });
  }
}

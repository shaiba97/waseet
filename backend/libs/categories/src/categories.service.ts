import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { EntityEventsService } from '@app/notifications';
import type { CreateCategoryDto, UpdateCategoryDto, CreateSubcategoryDto, UpdateSubcategoryDto, CreateSubjectDto, UpdateSubjectDto, CreateGradeDto, UpdateGradeDto, CreateLevelDto, UpdateLevelDto, CreateGradeSubjectDto, UpdateGradeSubjectDto } from './dto/categories.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async createCategory(dto: CreateCategoryDto) {
    const category = await this.prisma.category.create({ data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'created', entityId: category.id });
    return category;
  }

  async findAllCategories() {
    return this.prisma.category.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { subcategories: true } } },
    });
  }

  async findCategoryById(id: string) {
    return this.prisma.category.findUnique({ where: { id } });
  }

  async updateCategory(id: string, dto: UpdateCategoryDto) {
    const category = await this.prisma.category.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'updated', entityId: id });
    return category;
  }

  async removeCategory(id: string) {
    await this.prisma.category.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'categories', action: 'deleted', entityId: id });
  }

  async createSubcategory(dto: CreateSubcategoryDto) {
    const subcategory = await this.prisma.subcategory.create({ data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'created', entityId: subcategory.id });
    return subcategory;
  }

  async findSubcategories(categoryId: string) {
    return this.prisma.subcategory.findMany({
      where: { categoryId },
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { subjects: true } } },
    });
  }

  async findSubcategoryById(id: string) {
    return this.prisma.subcategory.findUnique({
      where: { id },
      include: { category: true },
    });
  }

  async updateSubcategory(id: string, dto: UpdateSubcategoryDto) {
    const subcategory = await this.prisma.subcategory.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'updated', entityId: id });
    return subcategory;
  }

  async removeSubcategory(id: string) {
    await this.prisma.subcategory.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'categories', action: 'deleted', entityId: id });
  }

  async createSubject(dto: CreateSubjectDto) {
    const subject = await this.prisma.subject.create({ data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'created', entityId: subject.id });
    return subject;
  }

  async findSubjects(subcategoryId: string) {
    return this.prisma.subject.findMany({
      where: { subcategoryId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findSubjectById(id: string) {
    return this.prisma.subject.findUnique({
      where: { id },
      include: { subcategory: { include: { category: true } } },
    });
  }

  async updateSubject(id: string, dto: UpdateSubjectDto) {
    const subject = await this.prisma.subject.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'updated', entityId: id });
    return subject;
  }

  async removeSubject(id: string) {
    await this.prisma.subject.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'categories', action: 'deleted', entityId: id });
  }

  async createGrade(dto: CreateGradeDto) {
    const grade = await this.prisma.grade.create({ data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'created', entityId: grade.id });
    return grade;
  }

  async findAllGrades() {
    return this.prisma.grade.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { courses: true, subjects: true } }, level: true },
    });
  }

  async findGradesByLevel(levelId: string) {
    return this.prisma.grade.findMany({
      where: { levelId },
      orderBy: { createdAt: 'asc' },
      include: { level: true, _count: { select: { courses: true, subjects: true } } },
    });
  }

  async findGradeById(id: string) {
    return this.prisma.grade.findUnique({
      where: { id },
      include: { level: true },
    });
  }

  async updateGrade(id: string, dto: UpdateGradeDto) {
    const grade = await this.prisma.grade.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'updated', entityId: id });
    return grade;
  }

  async removeGrade(id: string) {
    await this.prisma.grade.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'categories', action: 'deleted', entityId: id });
  }

  async createGradeSubject(dto: CreateGradeSubjectDto) {
    const gradeSubject = await this.prisma.gradeSubject.create({ data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'created', entityId: gradeSubject.id });
    return gradeSubject;
  }

  async findGradeSubjects(gradeId: string) {
    return this.prisma.gradeSubject.findMany({
      where: { gradeId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async updateGradeSubject(id: string, dto: UpdateGradeSubjectDto) {
    const gradeSubject = await this.prisma.gradeSubject.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'updated', entityId: id });
    return gradeSubject;
  }

  async removeGradeSubject(id: string) {
    await this.prisma.gradeSubject.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'categories', action: 'deleted', entityId: id });
  }

  async createLevel(dto: CreateLevelDto) {
    const level = await this.prisma.level.create({ data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'created', entityId: level.id });
    return level;
  }

  async findAllLevels() {
    return this.prisma.level.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { courses: true } }, category: true },
    });
  }

  async findLevelsByCategory(categoryId: string) {
    return this.prisma.level.findMany({
      where: { categoryId },
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { courses: true } }, category: true },
    });
  }

  async findLevelById(id: string) {
    return this.prisma.level.findUnique({
      where: { id },
      include: { category: true },
    });
  }

  async updateLevel(id: string, dto: UpdateLevelDto) {
    const level = await this.prisma.level.update({ where: { id }, data: dto });
    await this.entityEvents.emit({ domain: 'categories', action: 'updated', entityId: id });
    return level;
  }

  async removeLevel(id: string) {
    await this.prisma.level.delete({ where: { id } });
    await this.entityEvents.emit({ domain: 'categories', action: 'deleted', entityId: id });
  }
}

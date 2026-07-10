import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CurriculumService } from './curriculum.service';
import type { CreateSectionDto, UpdateSectionDto, CreateLessonDto, UpdateLessonDto, CreateLessonItemDto, UpdateLessonItemDto, CreateLessonDescriptionDto, UpdateLessonDescriptionDto, CreateLessonResourceDto, UpdateLessonResourceDto } from './dto/curriculum.dto';
import { JwtAuthGuard, Roles } from '@app/auth';

@UseGuards(JwtAuthGuard)
@Roles('admin')
@Controller('admin/curriculum')
export class CurriculumController {
  constructor(private readonly curriculumService: CurriculumService) {}

  // --- Sections ---

  @Get('sections')
  async findSections(@Query('courseId') courseId: string) {
    return this.curriculumService.findSections(courseId);
  }

  @Post('sections')
  async createSection(@Body() dto: CreateSectionDto) {
    return this.curriculumService.createSection(dto);
  }

  @Patch('sections/:id')
  async updateSection(@Param('id') id: string, @Body() dto: UpdateSectionDto) {
    return this.curriculumService.updateSection(id, dto);
  }

  @Delete('sections/:id')
  async removeSection(@Param('id') id: string) {
    return this.curriculumService.removeSection(id);
  }

  @Post('sections/reorder')
  async reorderSections(@Body('ids') ids: string[]) {
    return this.curriculumService.reorderSections(ids);
  }

  // --- Lessons ---

  @Get('lessons')
  async findLessons(@Query('sectionId') sectionId: string) {
    return this.curriculumService.findLessons(sectionId);
  }

  @Get('lessons/:id')
  async findLesson(@Param('id') id: string) {
    return this.curriculumService.findLessonById(id);
  }

  @Post('lessons')
  async createLesson(@Body() dto: CreateLessonDto) {
    return this.curriculumService.createLesson(dto);
  }

  @Patch('lessons/:id')
  async updateLesson(@Param('id') id: string, @Body() dto: UpdateLessonDto) {
    return this.curriculumService.updateLesson(id, dto);
  }

  @Delete('lessons/:id')
  async removeLesson(@Param('id') id: string) {
    return this.curriculumService.removeLesson(id);
  }

  @Post('lessons/reorder')
  async reorderLessons(@Body('ids') ids: string[]) {
    return this.curriculumService.reorderLessons(ids);
  }

  // --- Lesson Items ---

  @Post('items')
  async createItem(@Body() dto: CreateLessonItemDto) {
    return this.curriculumService.createLessonItem(dto);
  }

  @Patch('items/:id')
  async updateItem(@Param('id') id: string, @Body() dto: UpdateLessonItemDto) {
    return this.curriculumService.updateLessonItem(id, dto);
  }

  @Delete('items/:id')
  async removeItem(@Param('id') id: string) {
    return this.curriculumService.removeLessonItem(id);
  }

  // --- Lesson Descriptions ---

  @Post('descriptions')
  async createDescription(@Body() dto: CreateLessonDescriptionDto) {
    return this.curriculumService.createLessonDescription(dto);
  }

  @Patch('descriptions/:id')
  async updateDescription(@Param('id') id: string, @Body() dto: UpdateLessonDescriptionDto) {
    return this.curriculumService.updateLessonDescription(id, dto);
  }

  @Delete('descriptions/:id')
  async removeDescription(@Param('id') id: string) {
    return this.curriculumService.removeLessonDescription(id);
  }

  // --- Lesson Resources ---

  @Post('resources')
  async createResource(@Body() dto: CreateLessonResourceDto) {
    return this.curriculumService.createLessonResource(dto);
  }

  @Patch('resources/:id')
  async updateResource(@Param('id') id: string, @Body() dto: UpdateLessonResourceDto) {
    return this.curriculumService.updateLessonResource(id, dto);
  }

  @Delete('resources/:id')
  async removeResource(@Param('id') id: string) {
    return this.curriculumService.removeLessonResource(id);
  }
}

import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto, UpdateCourseDto, CreateObjectiveDto, UpdateObjectiveDto } from './dto/course.dto';
import { JwtAuthGuard } from '@app/auth';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateCourseDto) {
    return this.coursesService.create(dto);
  }

  @Get()
  async findAll(@Query('search') search?: string, @Query('categoryId') categoryId?: string, @Query('levelId') levelId?: string, @Query('gradeId') gradeId?: string) {
    return this.coursesService.findAll(search, categoryId, levelId, gradeId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.coursesService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() dto: UpdateCourseDto) {
    return this.coursesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }

  // --- Objectives ---

  @Get(':id/objectives')
  async findObjectives(@Param('id') id: string) {
    return this.coursesService.findObjectives(id);
  }

  @Post(':id/objectives')
  @UseGuards(JwtAuthGuard)
  async createObjective(@Param('id') id: string, @Body() dto: CreateObjectiveDto) {
    return this.coursesService.createObjective(id, dto);
  }

  @Patch('objectives/:objId')
  @UseGuards(JwtAuthGuard)
  async updateObjective(@Param('objId') objId: string, @Body() dto: UpdateObjectiveDto) {
    return this.coursesService.updateObjective(objId, dto);
  }

  @Delete('objectives/:objId')
  @UseGuards(JwtAuthGuard)
  async removeObjective(@Param('objId') objId: string) {
    return this.coursesService.removeObjective(objId);
  }
}

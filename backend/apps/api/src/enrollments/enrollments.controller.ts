import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { EnrollmentsService } from './enrollments.service';
import { CreateEnrollmentDto, UpdateEnrollmentDto } from './dto/enrollment.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { User } from '@supabase/supabase-js';

@ApiTags('Enrollments')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Enroll in a course' })
  async create(@CurrentUser() user: User, @Body() dto: CreateEnrollmentDto) {
    return this.enrollmentsService.create({ ...dto, user_id: user.id });
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my enrollments' })
  async myEnrollments(@CurrentUser() user: User) {
    return this.enrollmentsService.findByUser(user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get enrollments by course' })
  async findByCourse(@Query('courseId') courseId: string) {
    return this.enrollmentsService.findByCourse(courseId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update enrollment status' })
  async update(@Param('id') id: string, @Body() dto: UpdateEnrollmentDto) {
    return this.enrollmentsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Unenroll from a course' })
  async remove(@Param('id') id: string) {
    return this.enrollmentsService.remove(id);
  }
}

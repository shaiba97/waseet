import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { CreateEnrollmentDto, UpdateEnrollmentDto } from './dto/enrollment.dto';
import { JwtAuthGuard, CurrentUser } from '@app/auth';
import { ActiveSubscriptionGuard } from './active-subscription.guard';

@UseGuards(JwtAuthGuard)
@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @UseGuards(ActiveSubscriptionGuard)
  async create(@CurrentUser() user: { id: string }, @Body() dto: CreateEnrollmentDto) {
    return this.enrollmentsService.create({ ...dto, userId: user.id });
  }

  @Get('my')
  async myEnrollments(@CurrentUser() user: { id: string }) {
    return this.enrollmentsService.findByUser(user.id);
  }

  @Get()
  async findByCourse(@Query('courseId') courseId: string) {
    return this.enrollmentsService.findByCourse(courseId);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateEnrollmentDto) {
    return this.enrollmentsService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.enrollmentsService.remove(id);
  }
}

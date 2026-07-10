import { Controller, Get, Param, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { UpdateProgressDto } from './dto/progress.dto';
import { JwtAuthGuard, CurrentUser } from '@app/auth';

@UseGuards(JwtAuthGuard)
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post(':lessonId')
  async update(
    @CurrentUser() user: { id: string },
    @Param('lessonId') lessonId: string,
    @Body() dto: UpdateProgressDto,
  ) {
    return this.progressService.upsert(user.id, lessonId, dto);
  }

  @Get()
  async getCourseProgress(
    @CurrentUser() user: { id: string },
    @Query('courseId') courseId: string,
  ) {
    return this.progressService.getCourseProgress(user.id, courseId);
  }

  @Get(':lessonId')
  async findOne(@CurrentUser() user: { id: string }, @Param('lessonId') lessonId: string) {
    return this.progressService.findOne(user.id, lessonId);
  }
}

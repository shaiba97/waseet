import { Controller, Get, Param, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProgressService } from './progress.service';
import { UpdateProgressDto } from './dto/progress.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { User } from '@supabase/supabase-js';

@ApiTags('Progress')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post(':lessonId')
  @ApiOperation({ summary: 'Update progress for a lesson' })
  async update(
    @CurrentUser() user: User,
    @Param('lessonId') lessonId: string,
    @Body() dto: UpdateProgressDto,
  ) {
    return this.progressService.upsert(user.id, lessonId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get course progress for current user' })
  async getCourseProgress(
    @CurrentUser() user: User,
    @Query('courseId') courseId: string,
  ) {
    return this.progressService.getCourseProgress(user.id, courseId);
  }

  @Get(':lessonId')
  @ApiOperation({ summary: 'Get progress for a specific lesson' })
  async findOne(@CurrentUser() user: User, @Param('lessonId') lessonId: string) {
    return this.progressService.findOne(user.id, lessonId);
  }
}

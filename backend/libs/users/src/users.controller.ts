import { Controller, Get, Post, Param, Patch, Body, Delete, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard, CurrentUser } from '@app/auth';
import { EnrollmentsService } from '@app/enrollments';
import { ProgressService } from '@app/progress';
import { SubscriptionsService } from '@app/subscriptions';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly enrollmentsService: EnrollmentsService,
    private readonly progressService: ProgressService,
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get('profile')
  async getProfile(@CurrentUser() user: { id: string }) {
    return this.usersService.findById(user.id);
  }

  @Patch('profile')
  async updateProfile(@CurrentUser() user: { id: string }, @Body() dto: UpdateUserDto) {
    return this.usersService.update(user.id, dto as unknown as Record<string, unknown>);
  }

  @Get()
  async findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Get(':id/enrollments')
  async findUserEnrollments(@Param('id') id: string) {
    return this.enrollmentsService.findByUser(id);
  }

  @Get(':id/subscriptions')
  async findUserSubscriptions(@Param('id') id: string) {
    return this.subscriptionsService.findByUser(id);
  }

  @Get(':id/progress')
  async findUserProgress(@Param('id') id: string) {
    return this.progressService.findByUser(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto as unknown as Record<string, unknown>);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}

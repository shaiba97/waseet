import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { SubscriptionPlansService } from './subscription-plans.service';
import { CreatePlanDto, UpdatePlanDto } from './dto';
import { JwtAuthGuard, Roles } from '@app/auth';

@UseGuards(JwtAuthGuard)
@Roles('admin')
@Controller('admin/subscription-plans')
export class SubscriptionPlansController {
  constructor(private readonly plansService: SubscriptionPlansService) {}

  @Get()
  async findAll() {
    return this.plansService.findAll();
  }

  @Post()
  async create(@Body() dto: CreatePlanDto) {
    return this.plansService.create(dto);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.plansService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.plansService.remove(id);
  }
}

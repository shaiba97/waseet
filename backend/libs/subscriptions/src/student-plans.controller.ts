import { Controller, Get } from '@nestjs/common';
import { SubscriptionPlansService } from './subscription-plans.service';

@Controller('student/subscription-plans')
export class StudentPlansController {
  constructor(private readonly plansService: SubscriptionPlansService) {}

  @Get()
  async findAll() {
    return this.plansService.findAll();
  }
}

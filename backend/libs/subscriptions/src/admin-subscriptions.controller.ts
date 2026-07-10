import { Controller, Get, Post, Param, Body, Query, UseGuards } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard, Roles } from '@app/auth';
import { RejectSubscriptionDto, ReviewCancellationDto } from './dto';

@UseGuards(JwtAuthGuard)
@Roles('admin')
@Controller('admin/subscriptions')
export class AdminSubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('pending')
  async findPending() {
    return this.subscriptionsService.findPending();
  }

  @Get('cancellation-requests')
  async cancellationRequests() {
    return this.subscriptionsService.getCancellationRequests();
  }

  @Get('revenue/summary')
  async revenueSummary() {
    return this.subscriptionsService.getRevenueSummary();
  }

  @Get('revenue/by-period')
  async revenueByPeriod(@Query('groupBy') groupBy: string) {
    const valid = ['day', 'week', 'month', 'quarter', 'half-year', 'year'];
    const period = valid.includes(groupBy) ? groupBy as any : 'month';
    return this.subscriptionsService.getRevenueByPeriod(period);
  }

  @Post(':id/approve')
  async approve(@Param('id') id: string) {
    return this.subscriptionsService.approve(id);
  }

  @Post(':id/reject')
  async reject(@Param('id') id: string, @Body() dto: RejectSubscriptionDto) {
    return this.subscriptionsService.reject(id, dto.reason);
  }

  @Post(':id/review-cancellation')
  async reviewCancellation(@Param('id') id: string, @Body() dto: ReviewCancellationDto) {
    return this.subscriptionsService.reviewCancellation(id, dto.approve, dto.refundReceipt);
  }
}

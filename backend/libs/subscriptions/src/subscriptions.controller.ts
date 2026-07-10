import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionPlansService } from './subscription-plans.service';
import { PurchaseSubscriptionDto, CancelSubscriptionDto } from './dto';
import { JwtAuthGuard, CurrentUser } from '@app/auth';

@UseGuards(JwtAuthGuard)
@Controller('student/subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly plansService: SubscriptionPlansService,
  ) {}

  @Get()
  async findAll(@CurrentUser() user: { id: string }) {
    return this.subscriptionsService.findByUser(user.id);
  }

  @Post('purchase')
  async purchase(@CurrentUser() user: { id: string }, @Body() dto: PurchaseSubscriptionDto) {
    return this.subscriptionsService.purchase(user.id, dto.planId, dto.paymentReference, dto.paymentReceipt);
  }

  @Post(':id/cancel-request')
  async requestCancellation(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: CancelSubscriptionDto,
  ) {
    return this.subscriptionsService.requestCancellation(user.id, id, dto.reason, dto.refundAccountNumber, dto.refundAccountHolderName);
  }

  @Get('active')
  async active(@CurrentUser() user: { id: string }) {
    return this.subscriptionsService.checkActive(user.id);
  }
}

import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@app/prisma';
import { NotificationsService, EntityEventsService } from '@app/notifications';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly entityEvents: EntityEventsService,
  ) {}

  async findByUser(userId: string) {
    return this.prisma.subscription.findMany({
      where: { userId },
      include: { plan: true },
      orderBy: { startDate: 'desc' },
    });
  }

  async purchase(userId: string, planId: string, paymentReference?: string, paymentReceipt?: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Subscription plan not found');
    if (!plan.active) throw new BadRequestException('Subscription plan is not active');

    const active = await this.prisma.subscription.findFirst({
      where: { userId, status: 'active', endDate: { gt: new Date() } },
    });
    if (active) throw new BadRequestException('لديك اشتراك نشط بالفعل');

    const now = new Date();
    const endDate = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

    const sub = await this.prisma.subscription.create({
      data: {
        userId,
        planId,
        startDate: now,
        endDate,
        status: 'pending',
        paymentReference,
        paymentReceipt,
      },
      include: { plan: true },
    });

    await this.entityEvents.emit({ domain: 'subscriptions', action: 'created', entityId: sub.id });

    this.notifications.createForAdmins(
      'طلب اشتراك جديد',
      `قام طالب بتقديم طلب اشتراك في خطة "${plan.name}"`,
      'info',
    );

    return sub;
  }

  async findPending() {
    return this.prisma.subscription.findMany({
      where: { status: { in: ['pending', 'cancellation-requested'] } },
      include: {
        plan: true,
        user: { select: { id: true, email: true, fullName: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async approve(id: string) {
    const sub = await this.prisma.subscription.findUnique({
      where: { id },
      include: { plan: true },
    });
    if (!sub) throw new NotFoundException('Subscription not found');
    if (sub.status !== 'pending') throw new BadRequestException('Subscription is not pending');

    const now = new Date();
    const endDate = new Date(now.getTime() + sub.plan.durationDays * 24 * 60 * 60 * 1000);

    const updated = await this.prisma.subscription.update({
      where: { id },
      data: {
        status: 'active',
        startDate: now,
        endDate,
      },
      include: { plan: true, user: { select: { id: true, email: true, fullName: true } } },
    });

    await this.entityEvents.emit({ domain: 'subscriptions', action: 'updated', entityId: id });

    this.notifications.create(
      sub.userId,
      'تم الموافقة على اشتراكك',
      `تم تفعيل اشتراكك في خطة "${sub.plan.name}" بنجاح`,
      'success',
      '/profile',
    );

    return updated;
  }

  async reject(id: string, rejectionReason?: string) {
    const sub = await this.prisma.subscription.findUnique({
      where: { id },
      include: { plan: true },
    });
    if (!sub) throw new NotFoundException('Subscription not found');
    if (sub.status !== 'pending') throw new BadRequestException('Subscription is not pending');

    const updated = await this.prisma.subscription.update({
      where: { id },
      data: { status: 'cancelled', rejectionReason },
      include: { plan: true, user: { select: { id: true, email: true, fullName: true } } },
    });

    await this.entityEvents.emit({ domain: 'subscriptions', action: 'updated', entityId: id });

    this.notifications.create(
      sub.userId,
      'تم رفض طلب الاشتراك',
      rejectionReason ? `تم رفض اشتراكك في خطة "${sub.plan.name}": ${rejectionReason}` : `تم رفض اشتراكك في خطة "${sub.plan.name}"`,
      'error',
    );

    return updated;
  }

  async requestCancellation(userId: string, subscriptionId: string, reason: string, refundAccountNumber: string, refundAccountHolderName: string) {
    const sub = await this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: { plan: true, user: { select: { id: true, email: true, fullName: true } } },
    });
    if (!sub) throw new NotFoundException('Subscription not found');
    if (sub.userId !== userId) throw new ForbiddenException('You can only cancel your own subscription');
    if (sub.status !== 'active') throw new BadRequestException('Only active subscriptions can be cancelled');

    const hoursSinceStart = (Date.now() - sub.startDate.getTime()) / (1000 * 60 * 60);
    if (hoursSinceStart > 72) throw new BadRequestException('لقد تجاوزت فترة 72 ساعة للإلغاء');

    const updated = await this.prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: 'cancellation-requested',
        cancellationReason: reason,
        refundAccountNumber,
        refundAccountHolderName,
      },
      include: { plan: true, user: { select: { id: true, email: true, fullName: true } } },
    });

    await this.entityEvents.emit({ domain: 'subscriptions', action: 'updated', entityId: subscriptionId });

    this.notifications.createForAdmins(
      'طلب إلغاء اشتراك',
      `طلب الطالب ${sub.user?.fullName || sub.user.email || sub.userId} إلغاء اشتراكه في خطة "${sub.plan.name}"`,
      'warning',
    );

    return updated;
  }

  async reviewCancellation(id: string, approve: boolean, refundReceipt?: string) {
    const sub = await this.prisma.subscription.findUnique({
      where: { id },
      include: { plan: true, user: { select: { id: true, email: true, fullName: true } } },
    });
    if (!sub) throw new NotFoundException('Subscription not found');
    if (sub.status !== 'cancellation-requested') throw new BadRequestException('This subscription has no pending cancellation request');

    if (approve) {
      const updated = await this.prisma.subscription.update({
        where: { id },
        data: {
          status: 'cancelled',
          cancelledAt: new Date(),
          refundReceipt,
        },
        include: { plan: true, user: { select: { id: true, email: true, fullName: true } } },
      });

      await this.entityEvents.emit({ domain: 'subscriptions', action: 'updated', entityId: id });

      this.notifications.create(
        sub.userId,
        'تمت الموافقة على إلغاء الاشتراك',
        `تم إلغاء اشتراكك في خطة "${sub.plan.name}" وسيتم استرداد المبلغ المحول إلى حسابك البنكي`,
        'success',
        '/profile',
      );

      return updated;
    } else {
      const updated = await this.prisma.subscription.update({
        where: { id },
        data: {
          status: 'active',
          cancellationReason: null,
          refundAccountNumber: null,
        },
        include: { plan: true, user: { select: { id: true, email: true, fullName: true } } },
      });

      await this.entityEvents.emit({ domain: 'subscriptions', action: 'updated', entityId: id });

      this.notifications.create(
        sub.userId,
        'تم رفض طلب إلغاء الاشتراك',
        `تم رفض طلب إلغاء اشتراكك في خطة "${sub.plan.name}"، يرجى التواصل مع الدعم للمزيد من المعلومات`,
        'error',
      );

      return updated;
    }
  }

  async getCancellationRequests() {
    return this.prisma.subscription.findMany({
      where: { status: 'cancellation-requested' },
      include: {
        plan: true,
        user: { select: { id: true, email: true, fullName: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getRevenueSummary() {
    const active = await this.prisma.subscription.findMany({
      where: { status: 'active' },
      include: { plan: true },
    });

    const totalRevenue = active.reduce((sum, s) => sum + s.plan.price, 0);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const thisMonth = active.filter(s => s.startDate >= startOfMonth);
    const monthRevenue = thisMonth.reduce((sum, s) => sum + s.plan.price, 0);

    const pending = await this.prisma.subscription.count({ where: { status: 'pending' } });
    const cancellationRequests = await this.prisma.subscription.count({ where: { status: 'cancellation-requested' } });

    return {
      totalRevenue,
      activeSubscriptions: active.length,
      monthRevenue,
      pendingSubscriptions: pending,
      cancellationRequests,
    };
  }

  async getRevenueByPeriod(groupBy: 'day' | 'week' | 'month' | 'quarter' | 'half-year' | 'year') {
    const subscriptions = await this.prisma.subscription.findMany({
      where: { status: 'active' },
      include: { plan: true },
      orderBy: { startDate: 'asc' },
    });

    const now = new Date();
    const formatDate = (d: Date) => d.toISOString().slice(0, 10);

    const getPeriodKey = (d: Date): string => {
      switch (groupBy) {
        case 'day': return formatDate(d);
        case 'week': {
          const start = new Date(d);
          start.setDate(start.getDate() - start.getDay());
          return formatDate(start);
        }
        case 'month': return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        case 'quarter': {
          const q = Math.floor(d.getMonth() / 3) + 1;
          return `${d.getFullYear()}-Q${q}`;
        }
        case 'half-year': {
          const h = d.getMonth() < 6 ? 'H1' : 'H2';
          return `${d.getFullYear()}-${h}`;
        }
        case 'year': return `${d.getFullYear()}`;
        default: return formatDate(d);
      }
    };

    const endDate = new Date(now);
    let startDate: Date;
    switch (groupBy) {
      case 'day': startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); break;
      case 'week': startDate = new Date(now.getTime() - 12 * 7 * 24 * 60 * 60 * 1000); break;
      case 'month': startDate = new Date(now.getFullYear() - 1, now.getMonth(), 1); break;
      case 'quarter': startDate = new Date(now.getTime() - 4 * 90 * 24 * 60 * 60 * 1000); break;
      case 'half-year': startDate = new Date(now.getTime() - 2 * 180 * 24 * 60 * 60 * 1000); break;
      case 'year': startDate = new Date(now.getFullYear() - 2, 0, 1); break;
      default: startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const filtered = subscriptions.filter(s => s.startDate >= startDate && s.startDate <= endDate);
    const buckets = new Map<string, { revenue: number; count: number }>();

    for (const sub of filtered) {
      const key = getPeriodKey(sub.startDate);
      const existing = buckets.get(key) ?? { revenue: 0, count: 0 };
      existing.revenue += sub.plan.price;
      existing.count += 1;
      buckets.set(key, existing);
    }

    const totalRevenue = filtered.reduce((sum, s) => sum + s.plan.price, 0);

    return {
      groupBy,
      totalRevenue,
      totalSubscriptions: filtered.length,
      data: Array.from(buckets.entries())
        .map(([period, val]) => ({ period, revenue: val.revenue, count: val.count }))
        .sort((a, b) => a.period.localeCompare(b.period)),
    };
  }

  async checkActive(userId: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: {
        userId,
        status: 'active',
        endDate: { gt: new Date() },
      },
      include: { plan: true },
      orderBy: { endDate: 'desc' },
    });
    return {
      active: !!sub,
      subscription: sub,
    };
  }
}

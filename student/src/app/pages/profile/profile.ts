import { Component, inject, signal, PLATFORM_ID, OnDestroy } from '@angular/core';
import { isPlatformBrowser, DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';
import { SubscriptionsService } from '../../services/subscriptions.service';
import { CurrencyRatesService } from '../../services/currency-rates.service';
import { getErrorMsg } from '../../utils/error';
import { EnrollmentsService } from '../../services/enrollments.service';
import { ProgressService } from '../../services/progress.service';
import { lucideIcon } from '../../utils/lucide';
import { BookOpen, Play, GraduationCap, XCircle, Ban, Eye } from 'lucide';
import type { IconNode } from 'lucide';
import type { Subscription, SubscriptionStatus } from '../../models/subscription.model';
import type { Enrollment } from '../../models';

type Tab = 'courses' | 'subscriptions' | 'personal';

@Component({
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    <div class="max-w-3xl mx-auto px-4 py-6">
      <div class="flex items-center gap-1 mb-6 bg-[var(--color-surface-2)] rounded-xl p-1 overflow-x-auto hide-scrollbar flex-nowrap">
        @for (t of tabs; track t.key) {
          <button type="button" (click)="activeTab.set(t.key)" class="shrink-0 flex-1 md:flex-1 px-3 md:px-4 py-2 text-sm font-medium rounded-lg transition-all duration-[var(--transition-fast)] whitespace-nowrap"
            [class.bg-[var(--color-surface)]!text-[var(--color-text)]!shadow-sm]="activeTab() === t.key"
            [class.text-[var(--color-text-tertiary)]!hover:text-[var(--color-text)]!]="activeTab() !== t.key">
            {{ t.label }}
          </button>
        }
      </div>

      @switch (activeTab()) {
        @case ('courses') {
          @if (coursesLoading()) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">@for (_ of [1,2,3]; track _) { <div class="skeleton h-32 rounded-lg"></div> }</div>
          } @else if (enrollments().length === 0) {
            <div class="empty-state">
              <span [innerHTML]="bookIcon"></span>
              <h3>لم تسجل في أي دورة بعد</h3>
              <p>تصفح الدورات المتاحة وسجل في ما يناسبك</p>
              <a routerLink="/courses" class="btn btn-primary mt-4">تصفح الدورات</a>
            </div>
          } @else {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              @for (enrollment of enrollments(); track enrollment.id) {
                <div class="card p-4">
                  <div class="flex items-start gap-3 mb-3">
                    <div class="w-12 h-12 rounded-lg bg-[var(--color-primary-subtle)] flex items-center justify-center shrink-0">
                      <span class="text-[var(--color-primary)]" [innerHTML]="bookOpenIcon"></span>
                    </div>
                    <div class="min-w-0 flex-1">
                      <h3 class="text-sm font-semibold mb-0.5">{{ enrollment.course?.title }}</h3>
                      @if (enrollment.course?.subtitle) {
                        <p class="text-xs text-[var(--color-text-tertiary)] truncate">{{ enrollment.course!.subtitle }}</p>
                      }
                    </div>
                  </div>
                  @if (courseProgress()[enrollment.courseId] !== undefined) {
                    <div class="mb-2">
                      <div class="flex items-center justify-between text-xs text-[var(--color-text-tertiary)] mb-1">
                        <span>{{ courseProgress()[enrollment.courseId].percentage }}%</span>
                        <span>{{ courseProgress()[enrollment.courseId].completedLessons }}/{{ courseProgress()[enrollment.courseId].totalLessons }} درس</span>
                      </div>
                      <div class="progress-bar">
                        <div class="progress-bar-fill" [style.width.%]="courseProgress()[enrollment.courseId].percentage"></div>
                      </div>
                    </div>
                  } @else {
                    <div class="text-xs text-[var(--color-text-tertiary)] mb-2">لم تبدأ بعد</div>
                  }
                  <a [routerLink]="['/courses', enrollment.courseId, 'learn']" class="btn btn-primary btn-sm w-full justify-center mt-1">
                    <span [innerHTML]="playIcon"></span>
                    أكمل التعلم
                  </a>
                </div>
              }
            </div>
          }
        }

        @case ('subscriptions') {
          @if (subsLoading()) {
            <div class="space-y-2">@for (_ of [1,2,3]; track _) { <div class="skeleton h-16 rounded-lg"></div> }</div>
          } @else if (subscriptions().length === 0) {
            <div class="empty-state">
              <h3>لا يوجد اشتراكات</h3>
              <p>لم تقم بالاشتراك بعد في أي خطة</p>
              <a routerLink="/plans" class="btn btn-primary mt-3">تصفح الخطط</a>
            </div>
          } @else {
            <div class="space-y-2">
              @for (sub of subscriptions(); track sub.id) {
                <div class="card p-4">
                  <div class="flex items-center justify-between gap-3">
                    <div class="min-w-0">
                      <p class="text-sm font-semibold truncate">{{ sub.plan?.name }}</p>
                      <p class="text-xs text-[var(--color-text-tertiary)] mt-1">بداية: {{ sub.startDate | date }}</p>
                      @if (sub.status === 'active' && sub.endDate) {
                        <p class="text-xs text-[var(--color-text-tertiary)]">انتهاء: {{ sub.endDate | date }}</p>
                      }
                      @if (sub.status === 'active' && sub.plan) {
                        <p class="text-xs text-[var(--color-text-tertiary)]">المدة: {{ sub.plan.durationDays }} يوماً</p>
                        <p class="text-xs text-[var(--color-text-tertiary)]">المبلغ: {{ (sub.plan.price * (usdToSdg() || 1)) | number }} ج.س</p>
                      }
                      @if (sub.cancelledAt) {
                        <p class="text-xs text-[var(--color-text-tertiary)]">ملغي في: {{ sub.cancelledAt | date }}</p>
                      }
                    </div>
                    <span [class]="'badge badge-' + statusColor(sub.status) + ' text-xs shrink-0'">{{ statusLabel(sub.status) }}</span>
                  </div>
                  @if (sub.rejectionReason) {
                    <div class="mt-2 rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-3 py-2">
                      <p class="text-xs text-[var(--color-danger)]">{{ sub.rejectionReason }}</p>
                    </div>
                  }
                  @if (sub.status !== 'active' && sub.refundAccountHolderName) {
                    <p class="text-xs text-[var(--color-text-tertiary)] mt-2">اسم صاحب الحساب: {{ sub.refundAccountHolderName }}</p>
                  }
                  @if (sub.status !== 'active' && sub.refundAccountNumber) {
                    <p class="text-xs text-[var(--color-text-tertiary)]">رقم استرداد المبلغ: {{ sub.refundAccountNumber }}</p>
                  }
                  @if (sub.cancellationReason) {
                    <div class="mt-2 rounded-lg bg-[var(--color-warning-subtle)] border border-[var(--color-warning)]/20 px-3 py-2">
                      <p class="text-xs text-[var(--color-warning)]">سبب الإلغاء: {{ sub.cancellationReason }}</p>
                    </div>
                  }
                  @if (sub.refundReceipt) {
                    <div class="mt-2">
                      <button type="button" class="link text-xs flex items-center gap-1" (click)="showRefundReceipt(sub.refundReceipt!)">
                        <span [innerHTML]="eyeIcon"></span>
                        عرض إيصال استرداد المبلغ
                      </button>
                    </div>
                  }
                  <div class="mt-3">
                    @if (sub.status === 'active' && canCancel(sub)) {
                      <button type="button" (click)="openCancelDialog(sub)" class="btn btn-sm btn-danger">
                        <span [innerHTML]="cancelIcon"></span>
                        إلغاء الاشتراك
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          }
        }

        @case ('personal') {
          <div class="card p-6 mb-4">
            <div class="flex items-center gap-4 mb-6">
              <div class="w-16 h-16 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-xl font-bold text-black shrink-0">
                {{ avatarInitial() }}
              </div>
              <div>
                <h2 class="text-base font-semibold">{{ displayName() }}</h2>
                <p class="text-sm text-[var(--color-text-tertiary)]">{{ auth.user()?.email }}</p>
              </div>
            </div>

            @if (editing()) {
              <div class="flex flex-col gap-4">
                <div>
                  <label class="label">الاسم الكامل</label>
                  <input type="text" [value]="nameValue()" (input)="nameValue.set($any($event.target).value)" class="input w-full" />
                </div>
                <div>
                  <label class="label">البريد الإلكتروني</label>
                  <input type="email" [value]="emailValue()" (input)="emailValue.set($any($event.target).value)" class="input w-full" />
                </div>
                @if (editError()) {
                  <p class="text-sm text-[var(--color-danger)]">{{ editError() }}</p>
                }
                <div class="flex items-center gap-2">
                  <button type="button" (click)="save()" [disabled]="saving() || !nameValue().trim() || !emailValue().trim()" class="btn btn-primary btn-sm">
                    {{ saving() ? 'جارٍ...' : 'حفظ' }}
                  </button>
                  <button type="button" (click)="cancelEdit()" class="btn btn-ghost btn-sm">إلغاء</button>
                </div>
              </div>
            } @else {
              <div class="flex flex-col gap-4">
                <div>
                  <label class="label">الاسم الكامل</label>
                  <p class="text-sm text-[var(--color-text)]">{{ auth.user()?.fullName || '-' }}</p>
                </div>
                <div>
                  <label class="label">البريد الإلكتروني</label>
                  <p class="text-sm text-[var(--color-text)]">{{ auth.user()?.email }}</p>
                </div>
                <div>
                  <label class="label">تاريخ التسجيل</label>
                  <p class="text-sm text-[var(--color-text)]">{{ auth.user()?.createdAt | date }}</p>
                </div>
                <button type="button" (click)="startEdit()" class="btn btn-ghost btn-sm self-start mt-2">تعديل</button>
              </div>
            }

            <div class="flex flex-col gap-3 mt-6 pt-4 border-t border-[var(--color-border)]">
              <button type="button" (click)="logout()" class="link self-start text-sm">تسجيل الخروج</button>
              <button type="button" (click)="confirmDelete.set(true)" class="link self-start text-sm text-[var(--color-text-tertiary)] underline decoration-dotted underline-offset-2">حذف الحساب</button>
            </div>
          </div>
        }
      }
    </div>

    @if (cancelTarget()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" (click)="cancelDialogClose()">
        <div class="relative max-w-md w-full bg-[var(--color-surface)] rounded-xl shadow-2xl overflow-hidden" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
            <h2 class="text-sm font-semibold">طلب إلغاء الاشتراك</h2>
            <button type="button" (click)="cancelDialogClose()" class="btn btn-ghost btn-sm p-1 leading-none text-lg">&times;</button>
          </div>
          <div class="p-4 space-y-3">
            <div class="rounded-lg bg-[var(--color-danger-subtle)] border border-[var(--color-danger)]/20 px-4 py-3">
              <p class="text-xs text-[var(--color-danger)] font-semibold mb-1">تنبيه هام</p>
              <p class="text-xs text-[var(--color-danger)]">أي استخدام للكلمات البذيئة أو الشتائم أو ما شابه ذلك في سبب الإلغاء سيعرضك للمساءلة القانونية</p>
            </div>

            <div>
              <label class="label">سبب الإلغاء</label>
              <textarea [value]="cancelReason()" (input)="cancelReason.set($any($event.target).value)" rows="3" class="input w-full resize-none" placeholder="اذكر سبب إلغاء الاشتراك" maxlength="500"></textarea>
            </div>

            <div>
              <label class="label">اسم صاحب الحساب</label>
              <input type="text" [value]="cancelHolderName()" (input)="cancelHolderName.set($any($event.target).value)" class="input w-full" placeholder="أدخل اسم صاحب الحساب البنكي" />
            </div>

            <div>
              <label class="label">رقم الحساب البنكي لاسترداد المبلغ</label>
              <input type="text" [value]="cancelAccount()" (input)="cancelAccount.set($any($event.target).value)" class="input w-full" placeholder="أدخل رقم حسابك البنكي" />
            </div>

            @if (cancelError()) {
              <p class="text-xs text-[var(--color-danger)]">{{ cancelError() }}</p>
            }

            <div class="flex items-center gap-2 pt-1">
              <button type="button" class="btn btn-sm btn-danger" [disabled]="cancelling() || !cancelReason().trim() || !cancelAccount().trim() || !cancelHolderName().trim()" (click)="confirmCancel()">
                {{ cancelling() ? 'جارٍ...' : 'تأكيد طلب الإلغاء' }}
              </button>
              <button type="button" class="btn btn-sm btn-ghost" (click)="cancelDialogClose()">إلغاء</button>
            </div>
          </div>
        </div>
      </div>
    }

    @if (refundReceiptUrl()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" (click)="closeRefundReceipt()">
        <div class="relative max-w-lg w-full bg-[var(--color-surface)] rounded-xl shadow-2xl overflow-hidden" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
            <h2 class="text-sm font-semibold">إيصال استرداد المبلغ</h2>
            <button type="button" (click)="closeRefundReceipt()" class="btn btn-ghost btn-sm p-1 leading-none text-lg">&times;</button>
          </div>
          <div class="p-4">
            <img [src]="refundReceiptUrl()" alt="إيصال استرداد المبلغ" class="w-full rounded-lg" />
          </div>
        </div>
      </div>
    }

    @if (confirmDelete()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" (click)="confirmDelete.set(false)">
        <div class="relative max-w-sm w-full bg-[var(--color-surface)] rounded-xl shadow-2xl overflow-hidden" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
            <h2 class="text-sm font-semibold">حذف الحساب</h2>
            <button type="button" (click)="confirmDelete.set(false)" class="btn btn-ghost btn-sm p-1 leading-none text-lg">&times;</button>
          </div>
          <div class="p-4 space-y-3">
            <p class="text-sm text-[var(--color-text-secondary)] leading-relaxed">هل أنت متأكد من حذف حسابك؟ لا يمكن التراجع عن هذا الإجراء.</p>
            @if (deleteError()) {
              <p class="text-xs text-[var(--color-danger)]">{{ deleteError() }}</p>
            }
            <div class="flex items-center gap-2 pt-1">
              <button type="button" class="btn btn-sm btn-danger" [disabled]="deleting()" (click)="doDeleteAccount()">
                {{ deleting() ? 'جارٍ...' : 'تأكيد الحذف' }}
              </button>
              <button type="button" class="btn btn-sm btn-ghost" (click)="confirmDelete.set(false)">إلغاء</button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ProfilePage implements OnDestroy {
  readonly auth = inject(AuthService);
  readonly #router = inject(Router);
  readonly #subscriptions = inject(SubscriptionsService);
  readonly #enrollments = inject(EnrollmentsService);
  readonly #progress = inject(ProgressService);
  readonly #currencyRates = inject(CurrencyRatesService);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string }>);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #ic = (icon: IconNode, size?: number): SafeHtml => this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly bookIcon = this.#ic(GraduationCap, 32);
  protected readonly bookOpenIcon = this.#ic(BookOpen, 20);
  protected readonly playIcon = this.#ic(Play, 14);
  protected readonly cancelIcon = this.#ic(XCircle, 14);
  protected readonly eyeIcon = this.#ic(Eye, 14);

  protected readonly tabs: { key: Tab; label: string }[] = [
    { key: 'courses', label: 'دروسي' },
    { key: 'subscriptions', label: 'اشتراكاتي' },
    { key: 'personal', label: 'الشخصية' },
  ];

  protected readonly activeTab = signal<Tab>('courses');

  protected readonly coursesLoading = signal(true);
  protected readonly enrollments = signal<Enrollment[]>([]);
  protected readonly courseProgress = signal<Record<string, { percentage: number; completedLessons: number; totalLessons: number }>>({});

  protected readonly subsLoading = signal(true);
  protected readonly subscriptions = signal<Subscription[]>([]);
  protected readonly usdToSdg = signal(0);

  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly editError = signal('');
  protected readonly nameValue = signal('');
  protected readonly emailValue = signal('');

  protected readonly cancelTarget = signal<Subscription | null>(null);
  protected readonly cancelReason = signal('');
  protected readonly cancelAccount = signal('');
  protected readonly cancelHolderName = signal('');
  protected readonly cancelError = signal('');
  protected readonly cancelling = signal(false);

  protected readonly refundReceiptUrl = signal<string | null>(null);
  protected readonly confirmDelete = signal(false);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal('');

  constructor() {
    if (isPlatformBrowser(this.#platformId)) {
      this.#initCourses();
      this.#initSubscriptions();
      addEventListener('entity:change', this.#boundHandler);
    } else {
      this.coursesLoading.set(false);
      this.subsLoading.set(false);
    }
  }

  async #initCourses(): Promise<void> {
    try {
      const list = await this.#enrollments.getMyEnrollments();
      this.enrollments.set(list);
      for (const e of list) {
        try {
          const p = await this.#progress.getCourseProgress(e.courseId);
          this.courseProgress.update(m => ({ ...m, [e.courseId]: p }));
        } catch { /* ignore */ }
      }
    } catch { /* ignore */ } finally {
      this.coursesLoading.set(false);
    }
  }

  async #initSubscriptions(): Promise<void> {
    try {
      const [subs, rate] = await Promise.all([
        this.#subscriptions.getMySubscriptions(),
        this.#currencyRates.findCurrent().catch(() => ({ usdToSdg: 0 } as any)),
      ]);
      this.subscriptions.set(subs);
      this.usdToSdg.set(rate.usdToSdg);
    } catch { /* ignore */ } finally {
      this.subsLoading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string }>): void {
    if (event.detail.domain === 'enrollments' || event.detail.domain === 'progress') this.#initCourses();
    if (event.detail.domain === 'subscriptions' || event.detail.domain === 'users') this.#initSubscriptions();
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  protected displayName = () => this.auth.user()?.fullName || this.auth.user()?.email?.split('@')[0] || 'مستخدم';
  protected avatarInitial = () => (this.auth.user()?.fullName || this.auth.user()?.email || 'و').charAt(0).toUpperCase();

  protected startEdit(): void {
    this.nameValue.set(this.auth.user()?.fullName || '');
    this.emailValue.set(this.auth.user()?.email || '');
    this.editError.set('');
    this.editing.set(true);
  }

  protected cancelEdit(): void {
    this.editing.set(false);
    this.editError.set('');
  }

  protected async save(): Promise<void> {
    const name = this.nameValue().trim();
    const email = this.emailValue().trim();
    if (!name || !email) return;
    this.saving.set(true);
    this.editError.set('');
    try {
      await this.auth.updateProfile({ fullName: name, email });
      this.editing.set(false);
    } catch (err: unknown) {
      this.editError.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }

  protected canCancel(sub: Subscription): boolean {
    if (sub.status !== 'active') return false;
    const hoursSince = (Date.now() - new Date(sub.startDate).getTime()) / (1000 * 60 * 60);
    return hoursSince <= 72;
  }

  protected openCancelDialog(sub: Subscription): void {
    this.cancelTarget.set(sub);
    this.cancelReason.set('');
    this.cancelAccount.set('');
    this.cancelHolderName.set('');
    this.cancelError.set('');
  }

  protected cancelDialogClose(): void {
    this.cancelTarget.set(null);
    this.cancelReason.set('');
    this.cancelAccount.set('');
    this.cancelHolderName.set('');
    this.cancelError.set('');
  }

  protected async confirmCancel(): Promise<void> {
    const sub = this.cancelTarget();
    const reason = this.cancelReason().trim();
    const account = this.cancelAccount().trim();
    const holderName = this.cancelHolderName().trim();
    if (!sub || !reason || !account || !holderName) return;
    this.cancelling.set(true);
    this.cancelError.set('');
    try {
      const updated = await this.#subscriptions.requestCancellation(sub.id, reason, account, holderName);
      this.subscriptions.update(list => list.map(s => s.id === updated.id ? updated : s));
      this.cancelDialogClose();
    } catch (err: unknown) {
      this.cancelError.set(getErrorMsg(err));
    } finally {
      this.cancelling.set(false);
    }
  }

  protected showRefundReceipt(url: string): void {
    this.refundReceiptUrl.set(url);
  }

  protected logout(): void {
    this.auth.signOut();
  }

  protected async doDeleteAccount(): Promise<void> {
    this.deleting.set(true);
    this.deleteError.set('');
    try {
      await this.auth.deleteAccount();
      this.confirmDelete.set(false);
      this.#router.navigateByUrl('/signup');
    } catch (err: unknown) {
      this.deleteError.set(getErrorMsg(err));
    } finally {
      this.deleting.set(false);
    }
  }

  protected closeRefundReceipt(): void {
    this.refundReceiptUrl.set(null);
  }

  protected statusColor(status: SubscriptionStatus): string {
    switch (status) {
      case 'pending': return 'warning';
      case 'active': return 'success';
      case 'expired': return 'neutral';
      case 'cancelled': return 'danger';
      case 'cancellation-requested': return 'warning';
    }
  }

  protected statusLabel(status: SubscriptionStatus): string {
    switch (status) {
      case 'pending': return 'قيد المراجعة';
      case 'active': return 'مفعل';
      case 'expired': return 'منتهي';
      case 'cancelled': return 'ملغي';
      case 'cancellation-requested': return 'قيد الإلغاء';
    }
  }
}

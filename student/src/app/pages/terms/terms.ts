import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <div class="min-h-[calc(100dvh-3.5rem)]">
      <div class="h-14 flex items-center px-4 border-b border-[var(--color-border)]">
        <a routerLink="/" class="flex items-center">
          <img src="logo.png" alt="وسيط" class="h-8 w-auto" />
        </a>
      </div>
      <div class="max-w-3xl mx-auto px-4 py-12 md:py-16">
        <a routerLink="/signup" class="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-primary)] transition-colors mb-8">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 15l-5-5m0 0l5-5m-5 5h12"/></svg>
          العودة للتسجيل
        </a>

        <h1 class="text-2xl md:text-3xl font-bold tracking-tight leading-none mb-2">شروط الاستخدام</h1>
        <p class="text-sm text-[var(--color-text-tertiary)] mb-10">آخر تحديث: 9 يوليو 2026</p>

        <div class="flex flex-col gap-8 text-[15px] text-[var(--color-text-secondary)] leading-relaxed max-w-[65ch]">
          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">1. قبول الشروط</h2>
            <p>باستخدامك لمنصة وسيط، فإنك توافق على الالتكام بشروط الاستخدام هذه. إذا كنت لا توافق على أي جزء من هذه الشروط، فيجب عليك عدم استخدام المنصة. وسيط هي منصة تعليمية تقدم محتوى تعليمي عبر الإنترنت من خلال نظام اشتراك.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">2. الحساب والتسجيل</h2>
            <p>لستخدام بعض خدمات المنصة، يجب عليك إنشاء حساب. أنت مسؤول عن الحفاظ على سرية معلومات تسجيل الدخول الخاصة بك وعن جميع الأنشطة التي تحدث تحت حسابك. يجب أن تكون المعلومات التي تقدمها عند التسجيل صحيحة وكاملة ومحدثة.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">3. الاشتراكات والدفع</h2>
            <p>توفر وسيط اشتراكات دورية (شهرية/ربع سنوية) تمنحك حق الوصول إلى محتوى المنصة التعليمي خلال فترة الاشتراك. يتم الدفع مقدما ولا يمكن استرداده إلا وفقا لسياسة الاسترداد المعلنة. تخضع جميع خطط الاشتراك للشروط المحددة في صفحة الخطط وقت الدفع.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">4. استخدام المحتوى</h2>
            <p>جميع المواد التعليمية المتاحة على وسيط - بما في ذلك مقاطع الفيديو والاختبارات والوثائق والملفات - هي ملكية فكرية للمنصة. يسمح لك بمشاهدة واستخدام هذا المحتوى فقط لاغراض التعلم الشخصي غير التجارية أثناء فترة اشتراكك النشط.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">5. السلوك المحظور</h2>
            <p>لا يحق لك: (أ) مشاركة معلومات تسجيل الدخول الخاصة بك مع آخرين، (ب) تنزيل محتوى المنصة وتوزيعه بشكل غير مصرح به، (ج) استخدام المنصة لاي غرض غير قانوني، (د) محاولة الوصول غير المصرح به الى أنظمة المنصة.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">6. سياسة الإلغاء والاسترداد</h2>
            <p>يمكنك إلغاء اشتراكك خلال 72 ساعة من تاريخ الشراء لاسترداد المبلغ المدفوع بالكامل. في حالة الإلغاء خلال هذه الفترة، سيتم إنهاء وصولك إلى محتوى المنصة فورا بعد معالجة الطلب. لا يمكن إلغاء الاشتراك بعد انقضاء 72 ساعة من تاريخ الشراء. في حالات استثنائية، تحددها إدارة وسيط وفقا لتقديرها الخاص.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">7. إيقاف الحساب</h2>
            <p>تحتفظ وسيط بالحق في وقف أو إنهاء حسابك في أي وقت إذا انتهكت شروط الاستخدام هذه أو شاركت في سلوك تعتبره المنصة ضارا بالمنصة أو مستخدميها.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">8. تحديد المسؤولية</h2>
            <p>يتم تقديم المنصة ومحتواها "كما هي" دون أي ضمانات. لن تكون وسيط مسؤولة عن أي أضرار غير مباشرة أو تبعية ناشئة عن استخدامك للمنصة. يتم تقديم المحتوى التعليمي وسيط كمرجع تعليمي فقط ولا يضمن أي نتائج محددة.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">9. التعديلات</h2>
            <p>تحتفظ وسيط بالحق في تعديل شروط الاستخدام هذه في أي وقت. سيتم إشعارك بالتغييرات الجوهرية عبر البريد الإلكتروني أو من خلال المنصة. استمرار استخدامك للمنصة بعد التعديلات يعني قبولك بالشروط المعدلة.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">10. القانون الواجب التطبيق</h2>
            <p>تخضع هذه الشروط وتفسر وفقا لقوانين المملكة العربية السعودية. أي نزاع ينشأ عن هذه الشروط يخضع للاختصاص القضائي الحصري لمحاكم المملكة العربية السعودية.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">11. تواصل معنا</h2>
            <p>إذا كانت لديك أي أسئلة حول شروط الاستخدام ه، يرجى التواصل معنا عبر البريد الإلكتروني: <a href="mailto:support@waseet.com" class="text-[var(--color-primary)] hover:underline">support&#64;waseet.com</a></p>
          </section>
        </div>
      </div>
    </div>
  `,
})
export class TermsPage {}
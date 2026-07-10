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

        <h1 class="text-2xl md:text-3xl font-bold tracking-tight leading-none mb-2">سياسة الخصوصية</h1>
        <p class="text-sm text-[var(--color-text-tertiary)] mb-10">آخر تحديث: 9 يوليو 2026</p>

        <div class="flex flex-col gap-8 text-[15px] text-[var(--color-text-secondary)] leading-relaxed max-w-[65ch]">
          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">1. مقدمة</h2>
            <p>نحن في وسيط نأخذ خصوصيتك على محمل الجد. تصف سياسة الخصوصية هذه كيفية جمع واستخدام وحماية معلوماتك الشخصية عند استخدامك لمنصتنا التعليمية. باستخدامك وسيط، فإنك توافق على ممارسات جمع ومعالجة البيانات الموضحة في هذه السياسة.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">2. المعلومات التي نجمعها</h2>
            <ul class="list-disc pr-5 space-y-1.5">
              <li><strong>معلومات الحساب:</strong> الاسم الكامل والبريد الإلكتروني وكلمة المرور (مشفر).</li>
              <li><strong>معلومات الاستخدام:</strong> الدورات التي تسجل فيها، تقدمك في الدروس، إكمال المحتوى، ونتائج التقييمات.</li>
              <li><strong>معلومات الاشتراك:</strong> خطة الاشتراك التي اخترتها، تاريخ البدء والانتهاء، وحالة الاشتراك.</li>
              </ul>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">3. كيفية استخدام معلوماتك</h2>
            <ul class="list-disc pr-5 space-y-1.5">
              <li>لتقديم وإدارة حسابك واشتراكك.</li>
              <li>لتوفير محتوى تعليمي مخصص وتتبع تقدمك التعليمي.</li>
              <li>لتحسين المنصة وتطوير محتوى جديد بناءً على أنماط الاستخدام.</li>
              <li>لإرسال إشعارات مهمة حول حسابك، التحديثات، أو تغييرات السياسة.</li>
              <li>لدعم العملاء وحل المشكلات الفنية.</li>
            </ul>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">4. حماية البيانات</h2>
            <p>نطبق إجراءات أمنية مناسبة لحماية معلوماتك الشخصية من الوصول غير المصرح به أو التعديل أو الكشف أو التدمير. يتم تشفير كلمات المرور باستخدام تقنيات التشفير المتوافقة مع المعايير الصناعية. نستخدم اتصالات آمنة (HTTPS) لنقل البيانات بين جهازك وخوادمنا.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">5. ملفات تعريف الارتباط (Cookies)</h2>
            <p>نستخدم ملفات تعريف الارتباط و تقنيات مماثلة للحفاظ على جلستك وتحسين تجربتك على المنصة. تشمل ذلك ملفات تعريف الارتباط الضرورية لوظائف المنصة الأساسية وملفات تعريف الارتباط التحليلية لمساعدتنا على فهم كيفية استخدام المنصة. يمكنك التحكم في تفضيلات ملفات تعريف الارتباط من خلال إعدادات المتصفح الخاص بك.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">6. الاحتفاظ بالبيانات</h2>
            <p>نحتفظ بمعلوماتك الشخصية طالما كان حسابك نشطا او حسب الحاجة لتزويدك بالخدمات. بعد حذف حسابك، قد نحتفظ ببعض المعلومات للامتثال للالتزامات القانونية أو حل النزاعات أو إنفاذ اتفاقياتنا، ولكننا لن نحتفظ بها لأكثر من 90 يوما بعد حذف الحساب.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">7. حقوقك</h2>
            <p>لديك الحق في: (أ) الوصول إلى بياناتك الشخصية وتصحيحها، (ب) طلب حذف بياناتك، (ج) الاعتراض على معالجة بياناتك، (د) طلب نقل بياناتك إلى مزود آخر. يمكنك ممارسة هذه الحقوق عن طريق التواصل معنا على البريد الإلكتروني أدناه.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">8. خصوصية الأطفال</h2>
            <p>منصة وسيط موجهة للمستخدمين الذين تبلغ أعمارهم 16 عاما فما فوق. نحن لا نجمع بمعرفة معلومات شخصية من الأطفال دون سن 16 عاما. إذا علمنا أنه تم جمع بيانات من طفل دون سن 16 عاما دون موافقة الوالدين، فستتخذ إجراءات لحذف هذه المعلومات.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">9. التعديلات على سياسة الخصوصية</h2>
            <p>قد نقوم بتحديث سياسة الخصوصية هذه من وقت إلى آخر. سنقوم بإشعارك بالتغييرات الجوهرية عبر البريد الإلكتروني أو من خلال المنصة، وسيعتبر استمرار استخدامك للمنصة بعد التعديلات قبول منك بالسياسة المعدلة.</p>
          </section>

          <section>
            <h2 class="text-base font-semibold text-[var(--color-text)] mb-2">10. التواصل معنا</h2>
            <p>إذا كانت لديك أي أسئلة أو استفسارات حول سياسة الخصوصية هذه أو ممارسات التعامل مع البيانات لدينا، يرجى التواصل معنا عبر:<br />
            البريد الإلكتروني: <a href="mailto:privacy@waseet.com" class="text-[var(--color-primary)] hover:underline">privacy&#64;waseet.com</a></p>
          </section>
        </div>
      </div>
    </div>
  `,
})
export class PrivacyPage {}
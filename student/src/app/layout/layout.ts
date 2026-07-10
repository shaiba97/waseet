import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Header } from './header';
import { BottomNav } from './bottom-nav';
import { ToastContainer } from '../components/toast-container';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, Header, BottomNav, ToastContainer],
  template: `
    <app-header />
    <main class="min-h-[calc(100dvh-3.5rem)] pb-[4.5rem] md:pb-0 page-transition">
      <router-outlet />
    </main>
    <app-bottom-nav />
    <footer class="bg-[#0f172a] text-white hidden md:block">
      <div class="max-w-[1400px] mx-auto px-4 py-12 md:py-16">
        <div class="flex flex-col md:flex-row items-center justify-between gap-8">
          <div class="flex flex-col items-center md:items-start gap-2">
            <img src="logo.png" alt="وسيط" class="h-8 w-auto" />
            <p class="text-sm text-slate-400 max-w-[20ch] text-center md:text-start">منصة تعليمية تمنحك الوصول إلى جميع الدورات عبر اشتراك واحد</p>
          </div>
          <nav class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <a routerLink="/home" class="text-sm text-slate-300 hover:text-white transition-colors">الرئيسية</a>
            <a routerLink="/plans" class="text-sm text-slate-300 hover:text-white transition-colors">الاسعار</a>
            <a routerLink="/terms" class="text-sm text-slate-300 hover:text-white transition-colors">الشروط والأحكام</a>
            <a routerLink="/privacy" class="text-sm text-slate-300 hover:text-white transition-colors">سياسة الخصوصية</a>
            <a href="mailto:support@waseet.com" class="text-sm text-slate-300 hover:text-white transition-colors">المساعدة</a>
          </nav>
        </div>
        <div class="mt-10 pt-6 border-t border-slate-700 text-center">
          <p class="text-xs text-slate-500">&copy; 2026 وسيط. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
    <app-toast-container />
  `,
})
export class LayoutComponent {}

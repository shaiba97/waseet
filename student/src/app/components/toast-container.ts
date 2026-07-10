import { Component, inject } from '@angular/core';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2">
      @for (toast of toastSvc.toasts(); track toast.id) {
        <div
          class="rounded-lg px-4 py-3 text-sm font-medium shadow-lg transition-all duration-300 min-w-[16rem] text-center"
          [class]="toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                   toast.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' :
                   'bg-blue-50 text-blue-800 border border-blue-200'"
        >
          {{ toast.message }}
        </div>
      }
    </div>
  `,
})
export class ToastContainer {
  protected readonly toastSvc = inject(ToastService);
}
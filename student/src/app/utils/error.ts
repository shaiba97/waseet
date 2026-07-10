import { HttpErrorResponse } from '@angular/common/http';

const EN_TO_AR: Record<string, string> = {
  'Invalid credentials': 'بيانات الدخول غير صحيحة',
  'User not found': 'المستخدم غير موجود',
  'Email already exists': 'البريد الإلكتروني مستخدم بالفعل',
  'Subscription plan not found': 'خطة الاشتراك غير موجودة',
  'Subscription plan is not active': 'خطة الاشتراك غير نشطة',
  'Not found': 'غير موجود',
  'Forbidden': 'غير مصرح بالوصول',
  'Unauthorized': 'يرجى تسجيل الدخول أولاً',
};

function translate(msg: string): string {
  return EN_TO_AR[msg] ?? msg;
}

export function getErrorMsg(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error as Record<string, unknown> | string | null;
    if (typeof body === 'object' && body !== null) {
      const m = body['message'];
      if (typeof m === 'string') return translate(m);
      if (Array.isArray(m) && m.length > 0 && typeof m[0] === 'string') return translate(m[0]);
    }
    if (typeof body === 'string') return translate(body);
    if (err.status === 0) return 'تعذر الاتصال بالخادم';
    return 'حدث خطأ في الاتصال';
  }
  if (err instanceof Error) return err.message;
  return 'حدث خطأ غير متوقع';
}

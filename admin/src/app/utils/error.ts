import { HttpErrorResponse } from '@angular/common/http';

export function getErrorMsg(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body?.message) {
      return Array.isArray(body.message) ? body.message.join('؛ ') : body.message;
    }
    return err.statusText || 'فشل الحفظ';
  }
  if (err instanceof Error) return err.message;
  return 'فشل الحفظ';
}
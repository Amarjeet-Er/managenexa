import { HttpInterceptorFn } from '@angular/common/http';
import { ApplicationRef, inject } from '@angular/core';
import { finalize } from 'rxjs';

/**
 * Ensures zoneless Angular views re-render reliably after every HTTP request
 * (covering both `.subscribe()` and `await firstValueFrom(...)` callers).
 */
export const zonelessRefreshInterceptor: HttpInterceptorFn = (req, next) => {
  const appRef = inject(ApplicationRef);
  return next(req).pipe(
    finalize(() => {
      setTimeout(() => {
        try {
          appRef.tick();
        } catch {
          // Ignore if a tick is already running
        }
      }, 0);
    }),
  );
};

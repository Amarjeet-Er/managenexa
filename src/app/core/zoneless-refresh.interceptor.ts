import { HttpInterceptorFn } from '@angular/common/http';
import { ApplicationRef, inject } from '@angular/core';
import { finalize } from 'rxjs';

/**
 * Ensures zoneless Angular views re-render reliably after every HTTP request.
 * In Angular 22 zoneless mode, `appRef.tick()` only checks dirty views, so we
 * mark root component views dirty via `markForCheck()` before ticking.
 */
export const zonelessRefreshInterceptor: HttpInterceptorFn = (req, next) => {
  const appRef = inject(ApplicationRef);
  return next(req).pipe(
    finalize(() => {
      setTimeout(() => {
        try {
          for (const compRef of appRef.components) {
            compRef.changeDetectorRef.markForCheck();
          }
          appRef.tick();
        } catch {
          // Ignore if a tick is already running or view is destroyed
        }
      }, 0);
    }),
  );
};

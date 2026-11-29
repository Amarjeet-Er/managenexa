import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';

import { API_BASE_URL, API_ENDPOINTS } from '../../core/api-endpoints';

const ACCESS_TOKEN_KEY = 'managenexa_access_token';
const REFRESH_TOKEN_KEY = 'managenexa_refresh_token';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_BASE_URL)) {
    return next(req);
  }

  const isPublicAuth =
    req.url.includes('/auth/login') ||
    req.url.includes('/auth/owner-signup') ||
    req.url.includes('/auth/refresh') ||
    req.url.includes('/auth/forgot-password') ||
    req.url.includes('/auth/reset-password');

  const accessToken =
    typeof localStorage !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null;

  const authedReq =
    accessToken && !isPublicAuth && !req.headers.has('Authorization')
      ? req.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } })
      : req;

  const http = inject(HttpClient);

  return next(authedReq).pipe(
    catchError((err: unknown) => {
      if (
        err instanceof HttpErrorResponse &&
        err.status === 401 &&
        !isPublicAuth &&
        typeof localStorage !== 'undefined'
      ) {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
        if (refreshToken) {
          return http
            .post<{ accessToken: string; refreshToken: string }>(
              API_ENDPOINTS.auth.refresh,
              { refreshToken },
            )
            .pipe(
              switchMap((res) => {
                localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
                localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
                const retried = req.clone({
                  setHeaders: { Authorization: `Bearer ${res.accessToken}` },
                });
                return next(retried);
              }),
              catchError((refreshErr) => throwError(() => refreshErr)),
            );
        }
      }
      return throwError(() => err);
    }),
  );
};

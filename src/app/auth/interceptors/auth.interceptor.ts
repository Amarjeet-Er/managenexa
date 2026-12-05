import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Observable, catchError, finalize, shareReplay, switchMap, throwError } from 'rxjs';

import { API_BASE_URL, API_ENDPOINTS } from '../../core/api-endpoints';
import { ActionLoaderService } from '../../shared/services/action-loader.service';
import { AuthService } from '../services/auth.service';

const ACCESS_TOKEN_KEY = 'managenexa_access_token';
const REFRESH_TOKEN_KEY = 'managenexa_refresh_token';

let refreshInFlight$: Observable<{ accessToken: string; refreshToken: string }> | null = null;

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
  const injector = inject(Injector);
  const actionLoader = inject(ActionLoaderService);

  const isBackgroundOrInlineRequest =
    isPublicAuth ||
    req.url.includes('/auth/logout') ||
    req.url.includes('/contact') ||
    req.url.includes('/room/') ||
    req.url.includes('/recording');
  const shouldShowLoader = !isBackgroundOrInlineRequest;

  if (shouldShowLoader) {
    const label =
      req.method === 'GET'
        ? 'Loading...'
        : req.method === 'DELETE'
          ? 'Deleting...'
          : req.method === 'PATCH' || req.method === 'PUT'
            ? 'Updating...'
            : 'Saving...';
    actionLoader.show(label);
  }

  return next(authedReq).pipe(
    finalize(() => {
      if (shouldShowLoader) {
        actionLoader.hide();
      }
    }),
    catchError((err: unknown) => {
      if (
        err instanceof HttpErrorResponse &&
        err.status === 401 &&
        !isPublicAuth &&
        typeof localStorage !== 'undefined'
      ) {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refreshToken) {
          injector.get(AuthService).handleSessionExpired();
          return throwError(() => err);
        }

        if (!refreshInFlight$) {
          refreshInFlight$ = http
            .post<{ accessToken: string; refreshToken: string }>(
              API_ENDPOINTS.auth.refresh,
              { refreshToken },
            )
            .pipe(
              shareReplay(1),
              finalize(() => {
                refreshInFlight$ = null;
              }),
            );
        }

        return refreshInFlight$.pipe(
          switchMap((res) => {
            localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
            localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
            const retried = req.clone({
              setHeaders: { Authorization: `Bearer ${res.accessToken}` },
            });
            return next(retried);
          }),
          catchError((refreshErr) => {
            injector.get(AuthService).handleSessionExpired();
            return throwError(() => refreshErr);
          }),
        );
      }
      return throwError(() => err);
    }),
  );
};

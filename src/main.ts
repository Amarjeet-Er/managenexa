import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withNavigationErrorHandler,
} from '@angular/router';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { authInterceptor } from './app/auth/interceptors/auth.interceptor';
import { zonelessRefreshInterceptor } from './app/core/zoneless-refresh.interceptor';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor, zonelessRefreshInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      withNavigationErrorHandler((event) => {
        const msg = String((event?.error as any)?.message ?? event?.error ?? '');
        if (
          typeof window !== 'undefined' &&
          (msg.includes('dynamically imported module') || msg.includes('ChunkLoadError'))
        ) {
          const targetUrl = (event as any)?.url;
          if (typeof targetUrl === 'string' && targetUrl.startsWith('/')) {
            window.location.assign(targetUrl);
          } else {
            window.location.reload();
          }
        }
      }),
    ),
  ],
});

import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';

import { UserRole } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated() || !auth.hasValidRoleAndOrg()) {
    return router.createUrlTree(['/login']);
  }

  const blockRoute = auth.getAccessBlockRoute();
  if (blockRoute) {
    return router.createUrlTree([blockRoute]);
  }

  const expectedRole = route.data['role'] as UserRole | undefined;
  const currentRole = auth.getUserRole();

  if (expectedRole && currentRole === expectedRole) {
    return true;
  }

  return router.createUrlTree(['/unauthorized']);
};

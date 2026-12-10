
import {
  CanActivateFn,
  Router
} from '@angular/router';

import {
  inject,
  PLATFORM_ID
} from '@angular/core';

import {
  isPlatformBrowser
} from '@angular/common';

export const registrationGuard: CanActivateFn = (
  route,
  state
) => {

  const router = inject(Router);

  const platformId = inject(PLATFORM_ID);


  // During SSR, localStorage is not available.
  // The browser will perform the actual check.
  if (!isPlatformBrowser(platformId)) {
    return true;
  }


  const isRegistered =
    localStorage.getItem(
      'alzainhom_user_registered'
    ) === 'true';


  if (isRegistered) {
    return true;
  }


  // User is not registered.
  // Redirect to Welcome page.
  return router.createUrlTree(
    ['/welcome'],
    {
      queryParams: {
        returnUrl: state.url
      }
    }
  );

};
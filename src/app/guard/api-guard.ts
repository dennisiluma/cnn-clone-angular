import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Api } from '../service/api';



export const authGuard: CanActivateFn = (route, state) => {

  const api = inject(Api);
  const router = inject(Router);

  if (api.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/login']);

};


export const adminGuard: CanActivateFn = (route, state) => {

  const api = inject(Api);
  const router = inject(Router);

  if (api.isAuthenticated() && api.isAdmin()) {
    return true;
  }

  return router.createUrlTree(['/']);

};

export const authorGuard: CanActivateFn = (route, state) => {

  const api = inject(Api);
  const router = inject(Router);

  if (api.isAuthenticated() && api.isAuthor()) {
    return true;
  }

  return router.createUrlTree(['/']);

};
import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, take, map } from 'rxjs';



export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state) => {

  const auth = inject(AuthService);
  const router = inject(Router);
 

  /*if(!auth.isLoggedIn()){
    router.navigate(['/login']);
    return false;
  }
  if(!auth.hasRole(...allowedRoles)){
    auth.redirectByRole(auth.role()!);
    return false;
  }
  return true;*/


  const allowedRoles: string[] = route.data?.['roles'] ?? [];
 
  return toObservable(auth.isInitialized).pipe(
    filter(initialized => initialized === true),
    take(1),
    map(() => {
      if (!auth.isLoggedIn()) {
        router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
        return false;
      }
 
      if (allowedRoles.length === 0 || auth.hasRole(...allowedRoles)) {
        return true;
      }
 
      // Wrong role — redirect to their own dashboard
      const role = auth.role();
      if (role === 'ADMIN')    router.navigate(['/admin']);
      else if (role === 'SELLER') router.navigate(['/seller']);
      else                        router.navigate(['/customer']);
 
      return false;
    })
  );

 
}


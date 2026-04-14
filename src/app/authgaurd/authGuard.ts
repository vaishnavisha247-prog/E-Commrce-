import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { filter, map, take } from "rxjs";
import { toObservable } from "@angular/core/rxjs-interop";

export const authGuard : CanActivateFn = (_, state) =>{

  const auth = inject(AuthService);
  const router = inject(Router);
   return toObservable(auth.isInitialized).pipe(
    // Wait until initialization is done (true)
    filter(initialized => initialized === true),
    take(1),
    map(() => {
      if (auth.isLoggedIn()) {
        return true;
      }
      // Not logged in after init, send to login and preserve destination.
      router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    })
  );


}

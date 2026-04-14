import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, switchMap, throwError } from "rxjs";
import { AuthService } from "../services/auth.service";

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const isAuthEndpoint = req.url.includes('/auth/');
  const token = auth.getAccessToken();
  const request = req.clone(
    token && !isAuthEndpoint
      ? {
          withCredentials: true,
          setHeaders: { Authorization: `Bearer ${token}` },
        }
      : { withCredentials: true }
  );

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {

      if (error.status === 401 && !isAuthEndpoint) {

        return auth.refresh().pipe(
          catchError((refreshError: HttpErrorResponse) => {
            // Logout only when refresh itself is unauthorized/forbidden.
            if (refreshError.status === 401 || refreshError.status === 403) {
              auth.clear();
              router.navigate(['/login']);
            }
            return throwError(() => refreshError);
          }),
          switchMap(() => {
            const refreshedToken = auth.getAccessToken();
            const useHeaderToken = !!refreshedToken && refreshedToken !== token;
            const retryRequest = req.clone(
              useHeaderToken
                ? {
                    withCredentials: true,
                    setHeaders: { Authorization: `Bearer ${refreshedToken}` },
                  }
                : { withCredentials: true }
            );
            return next(retryRequest);
          })
        );
      }

      return throwError(() => error);
    })
  );
};

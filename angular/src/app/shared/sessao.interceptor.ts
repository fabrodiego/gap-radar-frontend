import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

/**
 * A API autentica por cookie (radar_sessao) no mesmo domínio: manda o cookie em toda chamada e, se a sessão caiu
 * (401), leva para o login guardando para onde voltar.
 */
export const sessaoInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  return next(req.clone({ withCredentials: true })).pipe(
    catchError((e: unknown) => {
      if (e instanceof HttpErrorResponse && e.status === 401 && !req.url.endsWith('/api/login')) {
        const voltar = router.url.startsWith('/login') ? undefined : router.url;
        void router.navigate(['/login'], { queryParams: voltar ? { voltar } : {} });
      }
      return throwError(() => e);
    }),
  );
};

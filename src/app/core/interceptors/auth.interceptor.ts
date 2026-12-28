import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, Observable, share, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

// Rutas que no llevan token ni intentan refrescarlo.
const RUTAS_ANONIMAS = ['/Seguridad/sso-login', '/Seguridad/refresh-token', '/Publico/', '/Catalogo/'];

let refrescando$: Observable<unknown> | null = null;

function esApiPrivada(url: string): boolean {
  return url.startsWith(environment.apiBaseUrl) && !RUTAS_ANONIMAS.some((r) => url.includes(r));
}

function conToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!esApiPrivada(req.url)) {
    return next(req);
  }

  const session = inject(SessionService);
  const auth = inject(AuthService);

  return next(conToken(req, session.token)).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status !== 401 || !session.refreshToken) {
        if (err.status === 401) {
          auth.logout(true);
        }
        return throwError(() => err);
      }

      // Una sola renovacion en paralelo; las demas peticiones esperan el mismo resultado.
      refrescando$ ??= auth.refresh().pipe(
        finalize(() => (refrescando$ = null)),
        share(),
      );

      return refrescando$.pipe(
        switchMap(() => next(conToken(req, session.token))),
        catchError((e) => {
          auth.logout(true);
          return throwError(() => e);
        }),
      );
    }),
  );
};

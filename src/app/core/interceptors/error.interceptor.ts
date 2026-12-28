import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notify = inject(NotificationService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // 401 lo gestiona el interceptor de autenticacion.
      if (err.status !== 401) {
        const mensaje =
          err.status === 0
            ? 'No se pudo conectar con el servidor'
            : err.status === 429
              ? 'Demasiadas solicitudes. Espera un momento e intenta nuevamente'
              : (err.error?.Message ?? 'Ocurrió un error inesperado');
        notify.error(mensaje);
      }
      return throwError(() => err);
    }),
  );
};

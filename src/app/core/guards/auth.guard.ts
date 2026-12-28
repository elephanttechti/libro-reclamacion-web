import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

/** Exige sesion; si no hay, redirige directamente al login de Negocio con el callback SSO. */
export const authGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  if (session.autenticado()) {
    return true;
  }
  inject(AuthService).redirigirALoginNegocio();
  return false;
};

/** Exige rol administrador de la empresa seleccionada. */
export const adminGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  return session.esAdmin() ? true : inject(Router).createUrlTree(['/panel']);
};

/** Exige tener una empresa activa asignada; si no, lleva a la pantalla de acceso sin empresa. */
export const empresaGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  return session.empresaId() ? true : inject(Router).createUrlTree(['/panel/sin-acceso']);
};

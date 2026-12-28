import { Routes } from '@angular/router';
import { adminGuard, authGuard, empresaGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'panel' },

  // Acceso (SSO desde Negocio)
  { path: 'sso', loadComponent: () => import('./features/sso/sso').then((m) => m.Sso) },

  // Publico (consumidor, sin login)
  {
    path: 'libro/:uuid',
    loadComponent: () => import('./features/publico/libro-form').then((m) => m.LibroForm),
  },
  {
    path: 'seguimiento',
    loadComponent: () => import('./features/publico/seguimiento').then((m) => m.SeguimientoPage),
  },

  // Privado (usuarios de la empresa)
  {
    path: 'panel',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        canActivate: [empresaGuard],
        loadComponent: () => import('./features/admin/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'reclamos',
        canActivate: [empresaGuard],
        loadComponent: () => import('./features/admin/reclamos-lista').then((m) => m.ReclamosLista),
      },
      {
        path: 'reclamos/:id',
        canActivate: [empresaGuard],
        loadComponent: () => import('./features/admin/reclamo-detalle').then((m) => m.ReclamoDetalle),
      },
      {
        path: 'sucursales',
        canActivate: [empresaGuard],
        loadComponent: () =>
          import('./features/admin/sucursales').then((m) => m.Sucursales),
      },
      {
        path: 'usuarios',
        canActivate: [empresaGuard, adminGuard],
        loadComponent: () => import('./features/admin/usuarios').then((m) => m.Usuarios),
      },
      {
        path: 'empresas',
        loadComponent: () => import('./features/admin/empresas').then((m) => m.Empresas),
      },
      {
        path: 'empresa',
        redirectTo: 'empresas',
        pathMatch: 'full',
      },
      {
        path: 'empresa/nueva',
        redirectTo: 'empresas',
        pathMatch: 'full',
      },
      {
        path: 'sin-acceso',
        loadComponent: () => import('./features/admin/sin-acceso').then((m) => m.SinAcceso),
      },
    ],
  },

  { path: '**', redirectTo: 'panel' },
];

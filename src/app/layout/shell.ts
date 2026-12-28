import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/services/auth.service';
import { SucursalService } from '../core/services/data.services';
import { SessionService } from '../core/services/session.service';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatMenuModule,
    MatDividerModule,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly session = inject(SessionService);
  private readonly auth = inject(AuthService);
  private readonly sucursalSvc = inject(SucursalService);
  private readonly router = inject(Router);

  protected readonly cuentaUrl = `${environment.negocioUrl.replace(/\/+$/, '')}/cuenta`;
  protected readonly currentYear = new Date().getFullYear();
  protected readonly movil = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 960px)')
      .pipe(map((r) => r.matches)),
    { initialValue: false },
  );

  protected readonly empresaNombre = computed(() => {
    const emp = this.session.empresaActual()?.Empresa;
    return emp?.NombreComercial || emp?.RazonSocial || 'Sin empresa';
  });

  protected readonly sucursalNombre = computed(() => {
    return this.session.sucursalActual()?.Nombre || 'Sin sucursal';
  });

  protected readonly iniciales = computed(() => {
    const p = this.session.profile();
    const base = (p?.Nombre || p?.Email || '?').trim();
    const parts = base.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return base.slice(0, 2).toUpperCase();
  });

  constructor() {
    // Carga las sucursales cada vez que cambia la empresa seleccionada.
    effect(() => {
      const empId = this.session.empresaId();
      if (!empId) {
        this.session.setSucursales([]);
        return;
      }
      this.sucursalSvc.listar(empId).subscribe({
        next: (lista) => this.session.setSucursales(lista),
        error: () => this.session.setSucursales([]),
      });
    });
  }

  protected cambiarEmpresa(id: number): void {
    if (id === this.session.empresaId()) return;
    this.session.seleccionarEmpresa(id);
    const url = this.router.url.split('?')[0];
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => this.router.navigateByUrl(url));
  }

  protected cambiarSucursal(id: number): void {
    if (id === this.session.sucursalId()) return;
    this.session.seleccionarSucursal(id);
  }

  protected nuevaEmpresa(): void {
    this.router.navigate(['/panel/empresas'], { queryParams: { nueva: 1 } });
  }

  protected irACuenta(event: MouseEvent): void {
    const token = this.session.token;
    if (!token || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const base = environment.negocioUrl.replace(/\/+$/, '');
    window.location.href = `${base}/sso?token=${encodeURIComponent(token)}&redirect=${encodeURIComponent('/cuenta')}`;
  }

  protected salir(): void {
    this.auth.logout(true);
  }
}

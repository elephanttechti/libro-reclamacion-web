import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';

/** Recibe ?token= desde Negocio, abre la sesion de la app y entra al panel. */
@Component({
  selector: 'app-sso',
  imports: [MatProgressSpinnerModule, MatButtonModule],
  template: `
    <div class="center-box">
      @if (error()) {
        <h2>No pudimos iniciar tu sesión</h2>
        <p class="muted">{{ error() }}</p>
        <a mat-flat-button [href]="negocioUrl">Volver a Negocio</a>
      } @else {
        <mat-spinner diameter="48" />
        <p>Validando tu acceso…</p>
      }
    </div>
  `,
})
export class Sso implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  protected readonly negocioUrl = environment.negocioUrl;
  protected readonly error = signal('');

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.error.set('No se recibió el token de acceso. Ingresa desde Negocio.');
      return;
    }
    this.auth.ssoLogin(token).subscribe({
      next: () => this.router.navigate(['/panel'], { replaceUrl: true }),
      error: (e) =>
        this.error.set(e?.error?.Message ?? 'El acceso no es válido o tu suscripción no incluye este servicio.'),
    });
  }
}

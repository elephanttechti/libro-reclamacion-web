import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { environment } from '../../../environments/environment';

/** El usuario ingresó con suscripción activa, pero no tiene ninguna empresa activa asignada. */
@Component({
  selector: 'app-sin-acceso',
  imports: [MatButtonModule],
  template: `
    <div class="center-box">
      <h2>No tienes acceso a ninguna empresa</h2>
      <p class="muted">
        Tu usuario está inactivo en las empresas de tu cuenta o las empresas fueron desactivadas.
        Pide al administrador de tu empresa que revise tu acceso.
      </p>
      <a mat-flat-button [href]="negocioUrl">Volver a Negocio</a>
    </div>
  `,
})
export class SinAcceso {
  protected readonly negocioUrl = environment.negocioUrl;
}

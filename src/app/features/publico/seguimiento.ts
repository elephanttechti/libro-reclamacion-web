import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute } from '@angular/router';
import { Seguimiento } from '../../core/models/models';
import { PublicoService } from '../../core/services/data.services';
import { NotificationService } from '../../core/services/notification.service';
import { RecaptchaService } from '../../core/services/recaptcha.service';
import { EstadoChip } from '../../shared/estado-chip';

@Component({
  selector: 'app-seguimiento',
  imports: [ReactiveFormsModule, DatePipe, MatFormFieldModule, MatInputModule, MatButtonModule, EstadoChip],
  template: `
    <div class="page seg">
      <h1>Seguimiento de reclamo</h1>
      <p class="muted">Ingresa el número de reclamo y el código de seguimiento que recibiste al registrarlo.</p>

      <form [formGroup]="form" (ngSubmit)="consultar()" class="grid-2">
        <mat-form-field appearance="outline">
          <mat-label>N° de reclamo</mat-label>
          <input matInput formControlName="numero" placeholder="LR-2026-000001" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Código de seguimiento</mat-label>
          <input matInput formControlName="codigo" />
        </mat-form-field>
        <div class="actions full">
          <button mat-flat-button type="submit" [disabled]="form.invalid || consultando()">
            {{ consultando() ? 'Consultando…' : 'Consultar' }}
          </button>
        </div>
      </form>

      @if (resultado(); as r) {
        <section class="resultado">
          <div class="cab">
            <h2>{{ r.Numero }}</h2>
            <app-estado-chip [nombre]="r.Estado" />
          </div>
          <p><strong>{{ r.Empresa }}</strong> · {{ r.Sucursal }}</p>
          <p class="muted">
            {{ r.TipoReclamo }} · Registrado el {{ r.FechaRegistro | date: 'dd/MM/yyyy HH:mm' }} ·
            Fecha límite de respuesta {{ r.FechaLimite | date: 'dd/MM/yyyy' }}
          </p>

          <h3>Respuestas de la empresa</h3>
          @for (resp of r.Respuestas; track $index) {
            <div class="resp">
              <span class="muted">{{ resp.Fecha | date: 'dd/MM/yyyy HH:mm' }}</span>
              <p>{{ resp.Texto }}</p>
            </div>
          } @empty {
            <p class="muted">Aún no hay respuesta de la empresa.</p>
          }
        </section>
      }
    </div>
  `,
  styles: `
    .seg {
      max-width: 760px;
    }
    .cab {
      display: flex;
      align-items: center;
      gap: 12px;
      h2 {
        margin: 0;
      }
    }
    .resultado {
      margin-top: 16px;
      background: #fff;
      border: 1px solid var(--mat-sys-outline-variant, #ddd);
      border-radius: 12px;
      padding: 16px 20px;
    }
    .resp {
      border-left: 3px solid var(--mat-sys-primary, #1565c0);
      padding-left: 12px;
      margin-bottom: 12px;
      p {
        white-space: pre-wrap;
        margin: 4px 0 0;
      }
    }
  `,
})
export class SeguimientoPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly publico = inject(PublicoService);
  private readonly recaptcha = inject(RecaptchaService);
  private readonly notify = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);

  protected readonly resultado = signal<Seguimiento | null>(null);
  protected readonly consultando = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    numero: ['', Validators.required],
    codigo: ['', Validators.required],
  });

  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap;
    const numero = q.get('numero');
    const codigo = q.get('codigo');
    if (numero && codigo) {
      this.form.setValue({ numero, codigo });
      void this.consultar();
    }
  }

  protected async consultar(): Promise<void> {
    if (this.form.invalid || this.consultando()) return;
    const { numero, codigo } = this.form.getRawValue();
    this.resultado.set(null);
    this.consultando.set(true);

    let token: string | null = null;
    try {
      token = await this.recaptcha.execute('consultar_seguimiento');
    } catch {
      this.consultando.set(false);
      this.notify.error('No se pudo completar la verificación de seguridad. Recarga la página e intenta nuevamente');
      return;
    }

    this.publico.seguimiento(numero.trim(), codigo.trim(), token).subscribe({
      next: (r) => {
        this.resultado.set(r);
        this.consultando.set(false);
      },
      error: () => {
        this.consultando.set(false);
      },
    });
  }
}

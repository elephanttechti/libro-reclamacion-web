import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { EmpresaRequest, TipoDocumento } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { CatalogoService, EmpresaService } from '../../core/services/data.services';
import { NotificationService } from '../../core/services/notification.service';
import { SessionService } from '../../core/services/session.service';
import { emailsValidator } from '../../shared/validators';

/** Alta de nueva empresa (/panel/empresa/nueva) y edicion de la empresa seleccionada (/panel/empresa). */
@Component({
  selector: 'app-empresa-form',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <div class="page narrow">
      <div class="page-header">
        <h1>{{ nueva ? 'Registrar nueva empresa' : 'Mi empresa' }}</h1>
      </div>
      @if (nueva) {
        <p class="muted">
          Registra una nueva empresa para administrar su Libro de Reclamaciones. Se creará automáticamente una
          sucursal "Sucursal principal" que luego podrás editar o complementar con más sucursales.
        </p>
      }

      <form [formGroup]="form" (ngSubmit)="guardar()">
        <div class="grid-2">
          <mat-form-field appearance="outline">
            <mat-label>Tipo de identificador</mat-label>
            <mat-select formControlName="TipoIdentificadorId">
              @for (t of tiposIdentificador(); track t.Id) {
                <mat-option [value]="t.Id">{{ t.Codigo }} — {{ t.Nombre }}</mat-option>
              }
            </mat-select>
            <mat-error>Selecciona el tipo de identificador</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Identificador</mat-label>
            <input
              matInput
              formControlName="Identificador"
              [maxlength]="tipoSel()?.LongitudMax ?? 12"
            />
            @if (tipoSel(); as t) {
              <mat-hint>
                {{ t.Codigo }}:
                @if (t.LongitudMin === t.LongitudMax) {
                  {{ t.LongitudMin }} {{ t.SoloNumerico ? 'dígitos' : 'caracteres' }}
                } @else {
                  entre {{ t.LongitudMin }} y {{ t.LongitudMax }} {{ t.SoloNumerico ? 'dígitos' : 'caracteres' }}
                }
              </mat-hint>
            }
            <mat-error>Identificador inválido</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Nombre o Razón Social</mat-label>
            <input matInput formControlName="RazonSocial" />
            <mat-error>Requerido</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Nombre comercial (opcional)</mat-label>
            <input matInput formControlName="NombreComercial" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Dirección fiscal</mat-label>
            <input matInput formControlName="Direccion" />
            <mat-error>Requerido</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Correo de contacto (opcional)</mat-label>
            <input matInput type="email" formControlName="Email" />
            <mat-error>Correo inválido</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Teléfono (opcional)</mat-label>
            <input matInput formControlName="Telefono" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Plazo de respuesta (días hábiles)</mat-label>
            <input matInput type="number" min="1" max="30" formControlName="PlazoRespuestaDias" />
            <mat-hint>Define la fecha límite de cada reclamo</mat-hint>
            <mat-error>Entre 1 y 30</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Correos que reciben el aviso de nuevos reclamos</mat-label>
            <input matInput formControlName="EmailsNotificacion" placeholder="atencion@empresa.pe, gerencia@empresa.pe" />
            <mat-hint>Separados por coma</mat-hint>
            <mat-error>Revisa los correos ingresados</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>URL del logo (opcional)</mat-label>
            <input matInput formControlName="LogoUrl" placeholder="https://…" />
          </mat-form-field>
        </div>

        <div class="actions">
          <button mat-flat-button type="submit" [disabled]="guardando()">
            {{ nueva ? 'Crear empresa' : 'Guardar cambios' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .narrow {
      max-width: 860px;
    }
  `,
})
export class EmpresaForm {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(EmpresaService);
  private readonly catalogos = inject(CatalogoService);
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  protected readonly session = inject(SessionService);

  protected readonly nueva = !!inject(ActivatedRoute).snapshot.data['nueva'];
  protected readonly guardando = signal(false);
  protected readonly tiposIdentificador = signal<TipoDocumento[]>([]);
  private readonly tipoIdSel = signal<number>(2); // RUC por defecto

  protected readonly tipoSel = computed(
    () => this.tiposIdentificador().find((t) => t.Id === this.tipoIdSel()) ?? null,
  );

  protected readonly form = this.fb.nonNullable.group({
    TipoIdentificadorId: [2, [Validators.required, Validators.min(1)]],
    Identificador: ['', [Validators.required]],
    RazonSocial: ['', [Validators.required, Validators.maxLength(200)]],
    NombreComercial: [''],
    Direccion: ['', [Validators.required, Validators.maxLength(250)]],
    Email: ['', [Validators.email]],
    Telefono: [''],
    EmailsNotificacion: ['', [Validators.required, emailsValidator]],
    PlazoRespuestaDias: [15, [Validators.required, Validators.min(1), Validators.max(30)]],
    LogoUrl: [''],
  });

  constructor() {
    this.catalogos.obtener().subscribe((c) => {
      this.tiposIdentificador.set(c.TiposIdentificador ?? []);
      this.aplicarValidadorIdentificador();
    });

    this.form.controls.TipoIdentificadorId.valueChanges.subscribe((id) => {
      this.tipoIdSel.set(id);
      this.aplicarValidadorIdentificador();
    });

    if (!this.nueva) {
      effect(() => {
        const e = this.session.empresaActual()?.Empresa;
        if (!e) return;
        this.tipoIdSel.set(e.TipoIdentificadorId || 2);
        this.form.reset({
          TipoIdentificadorId: e.TipoIdentificadorId || 2,
          Identificador: e.Identificador,
          RazonSocial: e.RazonSocial,
          NombreComercial: e.NombreComercial ?? '',
          Direccion: e.Direccion,
          Email: e.Email ?? '',
          Telefono: e.Telefono ?? '',
          EmailsNotificacion: e.EmailsNotificacion,
          PlazoRespuestaDias: e.PlazoRespuestaDias,
          LogoUrl: e.LogoUrl ?? '',
        });
        this.aplicarValidadorIdentificador();
      });
    } else {
      const email = this.session.profile()?.Email ?? '';
      if (email) {
        this.form.patchValue({ Email: email, EmailsNotificacion: email });
      }
    }
  }

  private aplicarValidadorIdentificador(): void {
    const t = this.tipoSel();
    const ctrl = this.form.controls.Identificador;
    const vals = [Validators.required];
    if (t) {
      vals.push(Validators.minLength(t.LongitudMin), Validators.maxLength(t.LongitudMax));
      if (t.SoloNumerico) {
        vals.push(Validators.pattern(/^\d+$/));
      }
    }
    ctrl.setValidators(vals);
    ctrl.updateValueAndValidity({ emitEvent: false });
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const opc = (s: string) => (s.trim() ? s.trim() : null);
    const req: EmpresaRequest = {
      TipoIdentificadorId: v.TipoIdentificadorId,
      Identificador: v.Identificador.trim(),
      RazonSocial: v.RazonSocial.trim(),
      NombreComercial: opc(v.NombreComercial),
      Direccion: v.Direccion.trim(),
      Email: opc(v.Email),
      Telefono: opc(v.Telefono),
      EmailsNotificacion: v.EmailsNotificacion.trim(),
      PlazoRespuestaDias: v.PlazoRespuestaDias,
      LogoUrl: opc(v.LogoUrl),
    };

    this.guardando.set(true);
    const op = this.nueva
      ? this.svc.crear(req)
      : this.svc.actualizar(this.session.empresaId()!, req);

    op.subscribe({
      next: (r) => {
        this.notify.ok(this.nueva ? 'Empresa registrada' : 'Datos actualizados');
        this.auth.recargarPerfil().subscribe({
          next: () => {
            this.session.seleccionarEmpresa(r.Empresa.Id);
            this.guardando.set(false);
            if (this.nueva) {
              this.router.navigate(['/panel']);
            }
          },
          error: () => this.guardando.set(false),
        });
      },
      error: () => this.guardando.set(false),
    });
  }
}

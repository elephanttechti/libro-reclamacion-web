import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute } from '@angular/router';
import { Empresa, EmpresaRequest, EmpresaUsuario, RolId, TipoDocumento } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { CatalogoService, EmpresaService } from '../../core/services/data.services';
import { NotificationService } from '../../core/services/notification.service';
import { SessionService } from '../../core/services/session.service';
import { EstadoChip } from '../../shared/estado-chip';
import { emailsValidator } from '../../shared/validators';

interface EmpresaDialogData {
  empresa: Empresa | null;
  tiposIdentificador: TipoDocumento[];
  defaultEmail: string;
}

@Component({
  selector: 'app-empresa-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.empresa ? 'Editar empresa' : 'Nueva empresa' }}</h2>
    <form [formGroup]="form" (ngSubmit)="guardar()">
      <mat-dialog-content>
        <div class="grid-2">
          <mat-form-field appearance="outline">
            <mat-label>Tipo de identificador</mat-label>
            <mat-select formControlName="TipoIdentificadorId">
              @for (t of data.tiposIdentificador; track t.Id) {
                <mat-option [value]="t.Id">{{ t.Codigo }} — {{ t.Nombre }}</mat-option>
              }
            </mat-select>
            <mat-error>Selecciona el tipo de identificador</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Identificador</mat-label>
            <input matInput formControlName="Identificador" [maxlength]="tipoSel()?.LongitudMax ?? 12" />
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
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit">Guardar</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class EmpresaDialog {
  private readonly fb = inject(FormBuilder);
  private readonly ref = inject(MatDialogRef<EmpresaDialog, EmpresaRequest>);
  protected readonly data = inject<EmpresaDialogData>(MAT_DIALOG_DATA);

  private readonly tipoIdSel = signal<number>(this.data.empresa?.TipoIdentificadorId || 2);
  protected readonly tipoSel = computed(
    () => this.data.tiposIdentificador.find((t) => t.Id === this.tipoIdSel()) ?? null,
  );

  protected readonly form = this.fb.nonNullable.group({
    TipoIdentificadorId: [this.data.empresa?.TipoIdentificadorId || 2, [Validators.required, Validators.min(1)]],
    Identificador: [this.data.empresa?.Identificador ?? '', [Validators.required]],
    RazonSocial: [this.data.empresa?.RazonSocial ?? '', [Validators.required, Validators.maxLength(200)]],
    NombreComercial: [this.data.empresa?.NombreComercial ?? ''],
    Direccion: [this.data.empresa?.Direccion ?? '', [Validators.required, Validators.maxLength(250)]],
    Email: [this.data.empresa?.Email ?? this.data.defaultEmail, [Validators.email]],
    Telefono: [this.data.empresa?.Telefono ?? ''],
    EmailsNotificacion: [
      this.data.empresa?.EmailsNotificacion ?? this.data.defaultEmail,
      [Validators.required, emailsValidator],
    ],
    PlazoRespuestaDias: [
      this.data.empresa?.PlazoRespuestaDias ?? 15,
      [Validators.required, Validators.min(1), Validators.max(30)],
    ],
    LogoUrl: [this.data.empresa?.LogoUrl ?? ''],
  });

  constructor() {
    this.aplicarValidadorIdentificador();
    this.form.controls.TipoIdentificadorId.valueChanges.subscribe((id) => {
      this.tipoIdSel.set(id);
      this.aplicarValidadorIdentificador();
    });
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
    this.ref.close({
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
    });
  }
}

@Component({
  selector: 'app-empresas',
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatDialogModule,
    EstadoChip,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Empresas</h1>
        <button mat-flat-button (click)="abrirModal(null)">
          <mat-icon>add</mat-icon> Nueva empresa
        </button>
      </div>
      <p class="muted">
        Administra las empresas asociadas a tu cuenta. Cada empresa puede tener sus propias sucursales y usuarios.
      </p>

      <div class="table-wrap">
        <table mat-table [dataSource]="session.empresas()">
          <ng-container matColumnDef="Identificador">
            <th mat-header-cell *matHeaderCellDef>Identificador</th>
            <td mat-cell *matCellDef="let item">
              <strong>{{ item.Empresa.TipoIdentificador }}</strong> {{ item.Empresa.Identificador }}
            </td>
          </ng-container>
          <ng-container matColumnDef="RazonSocial">
            <th mat-header-cell *matHeaderCellDef>Nombre o Razón Social</th>
            <td mat-cell *matCellDef="let item">
              {{ item.Empresa.RazonSocial }}
              @if (item.Empresa.NombreComercial) {
                <br /><span class="muted">{{ item.Empresa.NombreComercial }}</span>
              }
            </td>
          </ng-container>
          <ng-container matColumnDef="Direccion">
            <th mat-header-cell *matHeaderCellDef>Dirección</th>
            <td mat-cell *matCellDef="let item">{{ item.Empresa.Direccion || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="Estado">
            <th mat-header-cell *matHeaderCellDef>Estado</th>
            <td mat-cell *matCellDef="let item">
              @if (item.Empresa.Estado) {
                <app-estado-chip [nombre]="item.Empresa.Estado.Nombre" />
              }
            </td>
          </ng-container>
          <ng-container matColumnDef="Acciones">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let item">
              @if (item.RolId === RolId.AdminEmpresa) {
                <button mat-icon-button (click)="abrirModal(item)" matTooltip="Editar empresa" aria-label="Editar">
                  <mat-icon>edit</mat-icon>
                </button>
              }
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let row; columns: cols"></tr>
        </table>
      </div>
    </div>
  `,
})
export class Empresas {
  private readonly svc = inject(EmpresaService);
  private readonly catalogos = inject(CatalogoService);
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotificationService);
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  protected readonly session = inject(SessionService);

  protected readonly RolId = RolId;
  protected readonly tiposIdentificador = signal<TipoDocumento[]>([]);
  protected readonly cols = ['Identificador', 'RazonSocial', 'Direccion', 'Estado', 'Acciones'];

  constructor() {
    this.catalogos.obtener().subscribe((c) => {
      this.tiposIdentificador.set(c.TiposIdentificador ?? []);
      if (this.route.snapshot.queryParamMap.get('nueva') === '1') {
        this.abrirModal(null);
      }
    });
  }

  protected abrirModal(item: EmpresaUsuario | null): void {
    const ref = this.dialog.open<EmpresaDialog, EmpresaDialogData, EmpresaRequest>(EmpresaDialog, {
      width: '760px',
      maxWidth: '95vw',
      data: {
        empresa: item?.Empresa ?? null,
        tiposIdentificador: this.tiposIdentificador(),
        defaultEmail: this.session.profile()?.Email ?? '',
      },
    });

    ref.afterClosed().subscribe((req) => {
      if (!req) return;
      const id = item?.Empresa.Id ?? null;
      const op = id ? this.svc.actualizar(id, req) : this.svc.crear(req);
      op.subscribe((r) => {
        this.notify.ok(id ? 'Empresa actualizada' : 'Empresa registrada');
        this.auth.recargarPerfil().subscribe(() => {
          if (!id) {
            this.session.seleccionarEmpresa(r.Empresa.Id);
          }
        });
      });
    });
  }
}

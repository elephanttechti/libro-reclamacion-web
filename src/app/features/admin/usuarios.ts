import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CatalogoItem, Catalogos, EmpresaMiembro, EstadoId } from '../../core/models/models';
import { CatalogoService, EmpresaService } from '../../core/services/data.services';
import { NotificationService } from '../../core/services/notification.service';
import { SessionService } from '../../core/services/session.service';
import { EstadoChip } from '../../shared/estado-chip';

interface UsuarioDialogData {
  miembro: EmpresaMiembro | null;
  roles: CatalogoItem[];
}

interface UsuarioDialogResult {
  Email: string;
  RolId: number;
  EstadoId: number;
}

@Component({
  selector: 'app-usuario-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.miembro ? 'Editar usuario' : 'Nuevo usuario' }}</h2>
    <form [formGroup]="form" (ngSubmit)="guardar()">
      <mat-dialog-content>
        <div class="grid-2">
          <mat-form-field appearance="outline" class="full">
            <mat-label>Correo del usuario</mat-label>
            <input matInput type="email" formControlName="Email" [readonly]="!!data.miembro" />
            <mat-error>Ingresa un correo válido</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" [class.full]="!data.miembro">
            <mat-label>Rol</mat-label>
            <mat-select formControlName="RolId">
              @for (r of data.roles; track r.Id) {
                <mat-option [value]="r.Id">{{ r.Nombre }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          @if (data.miembro) {
            <mat-form-field appearance="outline">
              <mat-label>Estado</mat-label>
              <mat-select formControlName="EstadoId">
                <mat-option [value]="EstadoId.Activo">Activo</mat-option>
                <mat-option [value]="EstadoId.Inactivo">Inactivo</mat-option>
              </mat-select>
            </mat-form-field>
          }
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit">Guardar</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class UsuarioDialog {
  private readonly fb = inject(FormBuilder);
  private readonly ref = inject(MatDialogRef<UsuarioDialog, UsuarioDialogResult>);
  protected readonly data = inject<UsuarioDialogData>(MAT_DIALOG_DATA);
  protected readonly EstadoId = EstadoId;

  protected readonly form = this.fb.nonNullable.group({
    Email: [this.data.miembro?.Email ?? '', [Validators.required, Validators.email]],
    RolId: [this.data.miembro?.RolId ?? 3, [Validators.required]],
    EstadoId: [(this.data.miembro?.Estado?.Id ?? EstadoId.Activo) as number],
  });

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.ref.close({
      Email: v.Email.trim(),
      RolId: v.RolId,
      EstadoId: v.EstadoId,
    });
  }
}

@Component({
  selector: 'app-usuarios',
  imports: [
    DatePipe,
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
        <h1>Usuarios</h1>
        <button mat-flat-button (click)="abrirModal(null)">
          <mat-icon>add</mat-icon> Nuevo usuario
        </button>
      </div>
      <p class="muted">
        Agrega a las personas que atenderán los reclamos. Deben contar con cuenta en Negocio y acceso a este servicio;
        al agregarlas se les envía un aviso por correo.
      </p>

      <div class="table-wrap">
        <table mat-table [dataSource]="miembros()">
          <ng-container matColumnDef="Usuario">
            <th mat-header-cell *matHeaderCellDef>Usuario</th>
            <td mat-cell *matCellDef="let m">{{ m.Email }}</td>
          </ng-container>
          <ng-container matColumnDef="Rol">
            <th mat-header-cell *matHeaderCellDef>Rol</th>
            <td mat-cell *matCellDef="let m">{{ m.Rol }}</td>
          </ng-container>
          <ng-container matColumnDef="Estado">
            <th mat-header-cell *matHeaderCellDef>Estado</th>
            <td mat-cell *matCellDef="let m">
              @if (m.Estado) {
                <app-estado-chip [nombre]="m.Estado.Nombre" />
              }
            </td>
          </ng-container>
          <ng-container matColumnDef="Fecha">
            <th mat-header-cell *matHeaderCellDef>Desde</th>
            <td mat-cell *matCellDef="let m">{{ m.FechaCreacion | date: 'dd/MM/yyyy' }}</td>
          </ng-container>
          <ng-container matColumnDef="Acciones">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let m">
              <button mat-icon-button (click)="abrirModal(m)" matTooltip="Editar usuario" aria-label="Editar">
                <mat-icon>edit</mat-icon>
              </button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let row; columns: cols"></tr>
        </table>
      </div>
    </div>
  `,
})
export class Usuarios {
  private readonly svc = inject(EmpresaService);
  private readonly notify = inject(NotificationService);
  private readonly dialog = inject(MatDialog);
  private readonly session = inject(SessionService);

  protected readonly catalogos = signal<Catalogos | null>(null);
  protected readonly miembros = signal<EmpresaMiembro[]>([]);
  protected readonly cols = ['Usuario', 'Rol', 'Estado', 'Fecha', 'Acciones'];

  constructor() {
    inject(CatalogoService).obtener().subscribe((c) => this.catalogos.set(c));
    effect(() => this.cargar());
  }

  private cargar(): void {
    const id = this.session.empresaId();
    if (id) this.svc.miembros(id).subscribe((l) => this.miembros.set(l));
  }

  protected abrirModal(miembro: EmpresaMiembro | null): void {
    const empresaId = this.session.empresaId();
    if (!empresaId) return;

    const ref = this.dialog.open<UsuarioDialog, UsuarioDialogData, UsuarioDialogResult>(UsuarioDialog, {
      width: '520px',
      maxWidth: '95vw',
      data: {
        miembro,
        roles: this.catalogos()?.Roles ?? [],
      },
    });

    ref.afterClosed().subscribe((res) => {
      if (!res) return;
      if (miembro) {
        this.svc
          .actualizarMiembro(empresaId, miembro.Id, { RolId: res.RolId, EstadoId: res.EstadoId })
          .subscribe(() => {
            this.notify.ok('Usuario actualizado');
            this.cargar();
          });
      } else {
        this.svc.agregarMiembro(empresaId, { Email: res.Email, RolId: res.RolId }).subscribe(() => {
          this.notify.ok('Usuario agregado');
          this.cargar();
        });
      }
    });
  }
}

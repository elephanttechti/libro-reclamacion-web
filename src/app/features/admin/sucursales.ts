import { Clipboard } from '@angular/cdk/clipboard';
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
import { EstadoId, Sucursal, SucursalRequest } from '../../core/models/models';
import { SucursalService } from '../../core/services/data.services';
import { NotificationService } from '../../core/services/notification.service';
import { SessionService } from '../../core/services/session.service';
import { EstadoChip } from '../../shared/estado-chip';

@Component({
  selector: 'app-sucursal-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Editar sucursal' : 'Nueva sucursal' }}</h2>
    <form [formGroup]="form" (ngSubmit)="guardar()">
      <mat-dialog-content>
        <div class="grid-2">
          <mat-form-field appearance="outline">
            <mat-label>Código</mat-label>
            <input matInput formControlName="Codigo" />
            <mat-error>Requerido</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Nombre</mat-label>
            <input matInput formControlName="Nombre" />
            <mat-error>Requerido</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline" class="full">
            <mat-label>Dirección</mat-label>
            <input matInput formControlName="Direccion" />
            <mat-error>Requerido</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Correo (opcional)</mat-label>
            <input matInput type="email" formControlName="Email" />
            <mat-error>Correo inválido</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Teléfono (opcional)</mat-label>
            <input matInput formControlName="Telefono" />
          </mat-form-field>
          @if (data) {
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
export class SucursalDialog {
  private readonly fb = inject(FormBuilder);
  private readonly ref = inject(MatDialogRef<SucursalDialog, SucursalRequest>);
  protected readonly data = inject<Sucursal | null>(MAT_DIALOG_DATA);
  protected readonly EstadoId = EstadoId;

  protected readonly form = this.fb.nonNullable.group({
    Codigo: [this.data?.Codigo ?? '', [Validators.required, Validators.maxLength(20)]],
    Nombre: [this.data?.Nombre ?? '', [Validators.required, Validators.maxLength(150)]],
    Direccion: [this.data?.Direccion ?? '', [Validators.required, Validators.maxLength(250)]],
    Email: [this.data?.Email ?? '', [Validators.email, Validators.maxLength(150)]],
    Telefono: [this.data?.Telefono ?? '', [Validators.maxLength(20)]],
    EstadoId: [(this.data?.Estado?.Id ?? EstadoId.Activo) as number],
  });

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.ref.close({
      Codigo: v.Codigo.trim(),
      Nombre: v.Nombre.trim(),
      Direccion: v.Direccion.trim(),
      Email: v.Email.trim() || null,
      Telefono: v.Telefono.trim() || null,
      EstadoId: v.EstadoId,
    });
  }
}

@Component({
  selector: 'app-sucursales',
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
        <h1>Sucursales</h1>
        @if (session.esAdmin()) {
          <button mat-flat-button (click)="abrirModal(null)">
            <mat-icon>add</mat-icon> Nueva sucursal
          </button>
        }
      </div>
      <p class="muted">
        Cada sucursal tiene su propio enlace público al Libro de Reclamaciones. Comparte o publica el enlace de cada
        sucursal para que los consumidores registren sus reclamos.
      </p>

      <div class="table-wrap">
        <table mat-table [dataSource]="lista()">
          <ng-container matColumnDef="Codigo">
            <th mat-header-cell *matHeaderCellDef>Código</th>
            <td mat-cell *matCellDef="let e">{{ e.Codigo }}</td>
          </ng-container>
          <ng-container matColumnDef="Nombre">
            <th mat-header-cell *matHeaderCellDef>Nombre</th>
            <td mat-cell *matCellDef="let e">{{ e.Nombre }}</td>
          </ng-container>
          <ng-container matColumnDef="Direccion">
            <th mat-header-cell *matHeaderCellDef>Dirección</th>
            <td mat-cell *matCellDef="let e">{{ e.Direccion }}</td>
          </ng-container>
          <ng-container matColumnDef="Estado">
            <th mat-header-cell *matHeaderCellDef>Estado</th>
            <td mat-cell *matCellDef="let e">
              @if (e.Estado) {
                <app-estado-chip [nombre]="e.Estado.Nombre" />
              }
            </td>
          </ng-container>
          <ng-container matColumnDef="Acciones">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let e">
              <button mat-icon-button (click)="copiarEnlace(e)" matTooltip="Copiar enlace del libro" aria-label="Copiar enlace">
                <mat-icon>link</mat-icon>
              </button>
              <a mat-icon-button [href]="enlace(e)" target="_blank" matTooltip="Abrir libro público" aria-label="Abrir libro">
                <mat-icon>open_in_new</mat-icon>
              </a>
              @if (session.esAdmin()) {
                <button mat-icon-button (click)="abrirModal(e)" matTooltip="Editar sucursal" aria-label="Editar">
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
export class Sucursales {
  private readonly svc = inject(SucursalService);
  private readonly notify = inject(NotificationService);
  private readonly clipboard = inject(Clipboard);
  private readonly dialog = inject(MatDialog);
  protected readonly session = inject(SessionService);

  protected readonly lista = signal<Sucursal[]>([]);
  protected readonly cols = ['Codigo', 'Nombre', 'Direccion', 'Estado', 'Acciones'];

  constructor() {
    effect(() => this.cargar());
  }

  private cargar(): void {
    const id = this.session.empresaId();
    if (id) {
      this.svc.listar(id).subscribe((l) => {
        this.lista.set(l);
        this.session.setSucursales(l);
      });
    }
  }

  protected enlace(s: Sucursal): string {
    return `${window.location.origin}/libro/${s.Uuid}`;
  }

  protected copiarEnlace(s: Sucursal): void {
    this.clipboard.copy(this.enlace(s));
    this.notify.ok('Enlace del libro copiado');
  }

  protected abrirModal(sucursal: Sucursal | null): void {
    const empresaId = this.session.empresaId();
    if (!empresaId) return;

    const ref = this.dialog.open<SucursalDialog, Sucursal | null, SucursalRequest>(SucursalDialog, {
      width: '640px',
      maxWidth: '95vw',
      data: sucursal,
    });

    ref.afterClosed().subscribe((req) => {
      if (!req) return;
      const op = sucursal ? this.svc.actualizar(empresaId, sucursal.Id, req) : this.svc.crear(empresaId, req);
      op.subscribe(() => {
        this.notify.ok('Sucursal guardada');
        this.cargar();
      });
    });
  }
}

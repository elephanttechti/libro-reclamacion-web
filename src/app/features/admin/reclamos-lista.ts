import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Catalogos, Paginado, ReclamoResumen } from '../../core/models/models';
import { CatalogoService, ReclamoService } from '../../core/services/data.services';
import { SessionService } from '../../core/services/session.service';
import { EstadoChip } from '../../shared/estado-chip';

@Component({
  selector: 'app-reclamos-lista',
  imports: [
    DatePipe,
    RouterLink,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    EstadoChip,
  ],
  template: `
    <div class="page">
      <div class="page-header"><h1>Reclamos</h1></div>

      <form [formGroup]="filtros" (ngSubmit)="buscar(true)" class="grid filtros">
        <mat-form-field appearance="outline">
          <mat-label>Buscar (N°, nombre, documento, correo)</mat-label>
          <input matInput formControlName="Texto" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Estado</mat-label>
          <mat-select formControlName="EstadoId">
            <mat-option [value]="null">Todos</mat-option>
            @for (e of catalogos()?.EstadosReclamo ?? []; track e.Id) {
              <mat-option [value]="e.Id">{{ e.Nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Tipo</mat-label>
          <mat-select formControlName="TipoReclamoId">
            <mat-option [value]="null">Todos</mat-option>
            @for (t of catalogos()?.TiposReclamo ?? []; track t.Id) {
              <mat-option [value]="t.Id">{{ t.Nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <div class="check">
          <mat-checkbox formControlName="SoloVencidos">Solo vencidos</mat-checkbox>
          <button mat-flat-button type="submit">Buscar</button>
        </div>
      </form>

      <div class="table-wrap">
        <table mat-table [dataSource]="resultado()?.Items ?? []">
          <ng-container matColumnDef="Numero">
            <th mat-header-cell *matHeaderCellDef>N°</th>
            <td mat-cell *matCellDef="let r"><a [routerLink]="['/panel/reclamos', r.Id]">{{ r.Numero }}</a></td>
          </ng-container>
          <ng-container matColumnDef="Consumidor">
            <th mat-header-cell *matHeaderCellDef>Consumidor</th>
            <td mat-cell *matCellDef="let r">{{ r.Consumidor }}<br /><span class="muted">{{ r.ConsumidorDocumento }}</span></td>
          </ng-container>
          <ng-container matColumnDef="Tipo">
            <th mat-header-cell *matHeaderCellDef>Tipo</th>
            <td mat-cell *matCellDef="let r">{{ r.TipoReclamo }}</td>
          </ng-container>
          <ng-container matColumnDef="Sucursal">
            <th mat-header-cell *matHeaderCellDef>Sucursal</th>
            <td mat-cell *matCellDef="let r">{{ r.Sucursal }}</td>
          </ng-container>
          <ng-container matColumnDef="Estado">
            <th mat-header-cell *matHeaderCellDef>Estado</th>
            <td mat-cell *matCellDef="let r"><app-estado-chip [nombre]="r.Estado.Nombre" /> @if (r.Vencido) { <app-estado-chip nombre="Vencido" [vencido]="true" /> }</td>
          </ng-container>
          <ng-container matColumnDef="Fecha">
            <th mat-header-cell *matHeaderCellDef>Registro</th>
            <td mat-cell *matCellDef="let r">{{ r.FechaRegistro | date: 'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="Limite">
            <th mat-header-cell *matHeaderCellDef>Fecha límite</th>
            <td mat-cell *matCellDef="let r">{{ r.FechaLimite | date: 'dd/MM/yyyy' }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let row; columns: cols"></tr>
          <tr class="mat-row" *matNoDataRow><td class="mat-cell" [attr.colspan]="cols.length">No hay reclamos con esos filtros.</td></tr>
        </table>
      </div>

      <mat-paginator
        [length]="resultado()?.Total ?? 0"
        [pageSize]="tamano"
        [pageIndex]="pagina - 1"
        [pageSizeOptions]="[10, 20, 50]"
        (page)="cambiarPagina($event)"
      />
    </div>
  `,
  styles: `
    .filtros {
      align-items: start;
    }
    .check {
      display: flex;
      align-items: center;
      gap: 16px;
      height: 56px;
    }
  `,
})
export class ReclamosLista {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(ReclamoService);
  private readonly session = inject(SessionService);
  private readonly route = inject(ActivatedRoute);

  protected readonly catalogos = signal<Catalogos | null>(null);
  protected readonly resultado = signal<Paginado<ReclamoResumen> | null>(null);
  protected readonly cols = ['Numero', 'Consumidor', 'Tipo', 'Sucursal', 'Estado', 'Fecha', 'Limite'];
  protected pagina = 1;
  protected tamano = 20;

  protected readonly filtros = this.fb.group({
    Texto: [''],
    EstadoId: [null as number | null],
    TipoReclamoId: [null as number | null],
    SoloVencidos: [false],
  });

  constructor() {
    inject(CatalogoService).obtener().subscribe((c) => this.catalogos.set(c));

    const q = this.route.snapshot.queryParamMap;
    if (q.get('estadoId')) this.filtros.patchValue({ EstadoId: Number(q.get('estadoId')) });
    if (q.get('vencidos') === '1') this.filtros.patchValue({ SoloVencidos: true });

    effect(() => {
      if (this.session.empresaId()) this.buscar(true);
    });
  }

  protected buscar(reiniciar = false): void {
    const empresaId = this.session.empresaId();
    if (!empresaId) return;
    if (reiniciar) this.pagina = 1;
    const f = this.filtros.getRawValue();
    this.svc
      .buscar({
        EmpresaId: empresaId,
        EstadoId: f.EstadoId,
        TipoReclamoId: f.TipoReclamoId,
        Texto: f.Texto?.trim() || null,
        SoloVencidos: !!f.SoloVencidos,
        Pagina: this.pagina,
        TamanoPagina: this.tamano,
      })
      .subscribe((r) => this.resultado.set(r));
  }

  protected cambiarPagina(e: PageEvent): void {
    this.pagina = e.pageIndex + 1;
    this.tamano = e.pageSize;
    this.buscar();
  }
}

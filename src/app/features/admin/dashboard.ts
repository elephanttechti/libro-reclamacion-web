import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { Dashboard as DashboardDto } from '../../core/models/models';
import { ReclamoService } from '../../core/services/data.services';
import { SessionService } from '../../core/services/session.service';
import { EstadoChip } from '../../shared/estado-chip';

@Component({
  selector: 'app-dashboard',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    EstadoChip,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly svc = inject(ReclamoService);
  protected readonly session = inject(SessionService);

  protected readonly data = signal<DashboardDto | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly cols = ['Numero', 'Consumidor', 'Tipo', 'Estado', 'Fecha', 'Limite'];

  constructor() {
    effect((onCleanup) => {
      const id = this.session.empresaId();
      this.data.set(null);
      this.error.set(false);
      this.loading.set(!!id);
      if (!id) return;

      const subscription = this.svc.dashboard(id).subscribe({
        next: (data) => {
          this.data.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.error.set(true);
        },
      });
      onCleanup(() => subscription.unsubscribe());
    });
  }

  protected altura(cantidad: number, datos: { Cantidad: number }[]): number {
    const maximo = Math.max(0, ...datos.map((dato) => dato.Cantidad));
    return maximo === 0 ? 0 : (cantidad / maximo) * 100;
  }

  protected mesAbreviado(periodo: string): string {
    const [year, month] = periodo.split('-').map(Number);
    return new Intl.DateTimeFormat('es', { month: 'short' }).format(new Date(year, month - 1, 1));
  }

  protected mesNombre(periodo: string): string {
    const [year, month] = periodo.split('-').map(Number);
    return new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' }).format(
      new Date(year, month - 1, 1),
    );
  }
}

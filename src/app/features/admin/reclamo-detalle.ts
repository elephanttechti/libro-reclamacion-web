import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { RouterLink } from '@angular/router';
import { EstadoId, Reclamo } from '../../core/models/models';
import { ReclamoService } from '../../core/services/data.services';
import { NotificationService } from '../../core/services/notification.service';
import { SessionService } from '../../core/services/session.service';
import { EstadoChip } from '../../shared/estado-chip';

@Component({
  selector: 'app-reclamo-detalle',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    EstadoChip,
  ],
  templateUrl: './reclamo-detalle.html',
  styleUrl: './reclamo-detalle.scss',
})
export class ReclamoDetalle implements OnInit {
  /** Parametro de ruta :id. */
  readonly id = input.required<string>();

  private readonly svc = inject(ReclamoService);
  private readonly fb = inject(FormBuilder);
  private readonly notify = inject(NotificationService);
  protected readonly session = inject(SessionService);

  protected readonly reclamo = signal<Reclamo | null>(null);
  protected readonly guardando = signal(false);
  protected readonly anulando = signal(false);

  protected readonly EstadoId = EstadoId;

  protected readonly puedeEnProceso = computed(() => this.reclamo()?.Estado.Id === EstadoId.Registrado);
  protected readonly puedeAnular = computed(() =>
    [EstadoId.Registrado, EstadoId.EnProceso].includes(this.reclamo()?.Estado.Id ?? 0),
  );
  protected readonly puedeCerrar = computed(() => this.reclamo()?.Estado.Id === EstadoId.Respondido);
  protected readonly puedeResponder = computed(
    () => ![EstadoId.Cerrado, EstadoId.Anulado].includes(this.reclamo()?.Estado.Id ?? 0),
  );

  protected readonly respuesta = this.fb.nonNullable.control('', [Validators.required, Validators.minLength(10), Validators.maxLength(4000)]);
  protected readonly motivo = this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(500)]);

  ngOnInit(): void {
    this.svc.obtener(Number(this.id())).subscribe((r) => this.reclamo.set(r));
  }

  protected ubicacion(r: Reclamo): string {
    return [r.Distrito, r.Provincia, r.Departamento].filter((x) => !!x).join(', ');
  }

  protected responder(): void {
    if (this.respuesta.invalid) {
      this.respuesta.markAsTouched();
      return;
    }
    this.guardando.set(true);
    this.svc.responder(Number(this.id()), this.respuesta.value.trim()).subscribe({
      next: (r) => {
        this.reclamo.set(r);
        this.respuesta.reset('');
        this.guardando.set(false);
        this.notify.ok('Respuesta registrada. Se notificó al consumidor por correo.');
      },
      error: () => this.guardando.set(false),
    });
  }

  protected cambiarEstado(estadoId: number, comentario?: string): void {
    this.guardando.set(true);
    this.svc.cambiarEstado(Number(this.id()), estadoId, comentario).subscribe({
      next: (r) => {
        this.reclamo.set(r);
        this.anulando.set(false);
        this.motivo.reset('');
        this.guardando.set(false);
        this.notify.ok('Estado actualizado');
      },
      error: () => this.guardando.set(false),
    });
  }

  protected confirmarAnulacion(): void {
    if (this.motivo.invalid) {
      this.motivo.markAsTouched();
      return;
    }
    this.cambiarEstado(EstadoId.Anulado, this.motivo.value.trim());
  }
}

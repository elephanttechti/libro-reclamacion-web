import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { RegistrarReclamoRequest, RegistroReclamo, SucursalPublica } from '../../core/models/models';
import { PublicoService } from '../../core/services/data.services';
import { NotificationService } from '../../core/services/notification.service';
import { RecaptchaService } from '../../core/services/recaptcha.service';

@Component({
  selector: 'app-libro-form',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
  ],
  templateUrl: './libro-form.html',
  styleUrl: './libro-form.scss',
})
export class LibroForm {
  /** Parametro de ruta :uuid = uuid de la sucursal (withComponentInputBinding). */
  readonly uuid = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly publico = inject(PublicoService);
  private readonly recaptcha = inject(RecaptchaService);
  private readonly notify = inject(NotificationService);

  protected readonly sucursal = signal<SucursalPublica | null>(null);
  protected readonly noEncontrada = signal(false);
  protected readonly enviando = signal(false);
  protected readonly registro = signal<RegistroReclamo | null>(null);
  protected readonly hoy = new Date();

  protected readonly form = this.fb.nonNullable.group({
    TipoReclamoId: [0, [Validators.required, Validators.min(1)]],

    ConsumidorNombres: ['', [Validators.required, Validators.maxLength(100)]],
    ConsumidorApellidos: ['', [Validators.required, Validators.maxLength(100)]],
    TipoDocumentoId: [0, [Validators.required, Validators.min(1)]],
    ConsumidorDocumento: ['', [Validators.required]],
    ConsumidorEmail: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    ConsumidorTelefono: ['', [Validators.maxLength(20)]],
    ConsumidorDireccion: ['', [Validators.required, Validators.maxLength(250)]],
    Departamento: [''],
    Provincia: [''],
    Distrito: [''],

    MenorEdad: [false],
    ApoderadoNombres: [''],
    ApoderadoTipoDocumentoId: [0],
    ApoderadoDocumento: [''],

    TipoBienId: [0, [Validators.required, Validators.min(1)]],
    MonedaId: [0],
    Monto: [null as number | null, [Validators.min(0)]],
    BienDescripcion: ['', [Validators.required, Validators.maxLength(500)]],

    FechaIncidente: [null as Date | null],
    Detalle: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(3000)]],
    Pedido: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(2000)]],
    AceptaTerminos: [false, [Validators.requiredTrue]],
  });

  protected readonly menorEdad = signal(false);

  protected readonly tipoDocSel = computed(() => {
    const id = this.docId();
    return this.sucursal()?.Catalogos.TiposDocumento.find((t) => t.Id === id) ?? null;
  });
  private readonly docId = signal(0);

  constructor() {
    effect(() => {
      this.publico.sucursal(this.uuid()).subscribe({
        next: (s) => {
          this.sucursal.set(s);
          const c = s.Catalogos;
          // Valores por defecto razonables.
          this.form.patchValue({
            TipoDocumentoId: c.TiposDocumento[0]?.Id ?? 0,
            TipoBienId: 0,
          });
          this.docId.set(this.form.controls.TipoDocumentoId.value);
          this.aplicarValidadorDocumento();
        },
        error: () => this.noEncontrada.set(true),
      });
    });

    this.form.controls.TipoDocumentoId.valueChanges.subscribe((id) => {
      this.docId.set(id);
      this.aplicarValidadorDocumento();
    });

    this.form.controls.MenorEdad.valueChanges.subscribe((menor) => {
      this.menorEdad.set(menor);
      const { ApoderadoNombres, ApoderadoDocumento, ApoderadoTipoDocumentoId } = this.form.controls;
      for (const c of [ApoderadoNombres, ApoderadoDocumento]) {
        c.setValidators(menor ? [Validators.required, Validators.maxLength(150)] : []);
        c.updateValueAndValidity();
      }
      ApoderadoTipoDocumentoId.setValidators(menor ? [Validators.required, Validators.min(1)] : []);
      ApoderadoTipoDocumentoId.updateValueAndValidity();
      if (menor && !ApoderadoTipoDocumentoId.value) {
        ApoderadoTipoDocumentoId.setValue(this.sucursal()?.Catalogos.TiposDocumento[0]?.Id ?? 0);
      }
    });
  }

  private aplicarValidadorDocumento(): void {
    const t = this.tipoDocSel();
    const ctrl = this.form.controls.ConsumidorDocumento;
    const validadores = [Validators.required];
    if (t) {
      validadores.push(Validators.minLength(t.LongitudMin), Validators.maxLength(t.LongitudMax));
      if (t.SoloNumerico) validadores.push(Validators.pattern(/^\d+$/));
    }
    ctrl.setValidators(validadores);
    ctrl.updateValueAndValidity();
  }

  protected async enviar(): Promise<void> {
    if (this.enviando()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.error('Revisa los campos marcados antes de enviar');
      return;
    }
    this.enviando.set(true);
    try {
      const token = await this.recaptcha.execute('registro_reclamo');
      this.publico.registrar(this.construir(), token).subscribe({
        next: (r) => {
          this.registro.set(r);
          this.enviando.set(false);
          window.scrollTo({ top: 0 });
        },
        error: () => this.enviando.set(false),
      });
    } catch {
      this.enviando.set(false);
      this.notify.error('No se pudo completar la verificación de seguridad. Recarga la página e intenta nuevamente');
    }
  }

  private construir(): RegistrarReclamoRequest {
    const v = this.form.getRawValue();
    const vacio = (s: string | null | undefined) => (s && s.trim() ? s.trim() : null);
    return {
      SucursalUuid: this.uuid(),
      TipoReclamoId: v.TipoReclamoId,
      ConsumidorNombres: v.ConsumidorNombres.trim(),
      ConsumidorApellidos: v.ConsumidorApellidos.trim(),
      TipoDocumentoId: v.TipoDocumentoId,
      ConsumidorDocumento: v.ConsumidorDocumento.trim(),
      ConsumidorEmail: v.ConsumidorEmail.trim(),
      ConsumidorTelefono: vacio(v.ConsumidorTelefono),
      ConsumidorDireccion: v.ConsumidorDireccion.trim(),
      Departamento: vacio(v.Departamento),
      Provincia: vacio(v.Provincia),
      Distrito: vacio(v.Distrito),
      MenorEdad: v.MenorEdad,
      ApoderadoNombres: v.MenorEdad ? vacio(v.ApoderadoNombres) : null,
      ApoderadoTipoDocumentoId: v.MenorEdad ? v.ApoderadoTipoDocumentoId : null,
      ApoderadoDocumento: v.MenorEdad ? vacio(v.ApoderadoDocumento) : null,
      TipoBienId: v.TipoBienId,
      MonedaId: v.Monto != null && v.MonedaId ? v.MonedaId : null,
      Monto: v.Monto,
      BienDescripcion: v.BienDescripcion.trim(),
      FechaIncidente: v.FechaIncidente ? this.fechaIso(v.FechaIncidente) : null,
      Detalle: v.Detalle.trim(),
      Pedido: v.Pedido.trim(),
      AceptaTerminos: v.AceptaTerminos,
    };
  }

  /** yyyy-MM-dd en hora local (evita el desfase de toISOString). */
  private fechaIso(d: Date): string {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
}

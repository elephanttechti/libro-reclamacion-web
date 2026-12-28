import { Component, computed, input } from '@angular/core';

/** Muestra un estado (codigo de tb_estado) como etiqueta de color. */
@Component({
  selector: 'app-estado-chip',
  template: `<span class="chip" [class]="clase()">{{ etiqueta() }}</span>`,
})
export class EstadoChip {
  readonly nombre = input.required<string>();
  /** Fuerza el aspecto "vencido" (rojo) con el texto indicado. */
  readonly vencido = input(false);

  protected readonly clase = computed(() => (this.vencido() ? 'vencido' : this.nombre()));
  protected readonly etiqueta = computed(() => {
    const t = this.nombre().replace(/_/g, ' ').toLowerCase();
    return t.charAt(0).toUpperCase() + t.slice(1);
  });
}

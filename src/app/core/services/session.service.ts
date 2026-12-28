import { computed, Injectable, signal } from '@angular/core';
import { EmpresaUsuario, RolId, Sucursal, UserProfile } from '../models/models';

const KEY_PROFILE = 'lr.profile';
const KEY_EMPRESA = 'lr.empresa';
const KEY_SUCURSAL = 'lr.sucursal';

@Injectable({ providedIn: 'root' })
export class SessionService {
  readonly profile = signal<UserProfile | null>(this.read<UserProfile>(KEY_PROFILE));
  private readonly empresaIdSel = signal<number | null>(this.read<number>(KEY_EMPRESA));
  readonly sucursales = signal<Sucursal[]>([]);
  private readonly sucursalIdSel = signal<number | null>(this.read<number>(KEY_SUCURSAL));

  readonly autenticado = computed(() => !!this.profile()?.Token);
  readonly empresas = computed<EmpresaUsuario[]>(() => this.profile()?.Empresas ?? []);

  /** Empresa seleccionada; si la guardada ya no existe, la primera disponible. */
  readonly empresaActual = computed<EmpresaUsuario | null>(() => {
    const lista = this.empresas();
    return lista.find((e) => e.Empresa.Id === this.empresaIdSel()) ?? lista[0] ?? null;
  });
  readonly empresaId = computed(() => this.empresaActual()?.Empresa.Id ?? null);
  readonly rolId = computed(() => this.empresaActual()?.RolId ?? null);

  /** Sucursal seleccionada dentro de la empresa actual. */
  readonly sucursalActual = computed<Sucursal | null>(() => {
    const lista = this.sucursales();
    return lista.find((s) => s.Id === this.sucursalIdSel()) ?? lista[0] ?? null;
  });
  readonly sucursalId = computed(() => this.sucursalActual()?.Id ?? null);

  readonly esAdmin = computed(() => this.rolId() === RolId.AdminEmpresa);
  /** Puede responder y cambiar estados (administrador o gestor). */
  readonly puedeGestionar = computed(
    () => this.rolId() === RolId.AdminEmpresa || this.rolId() === RolId.Gestor,
  );

  get token(): string | null {
    return this.profile()?.Token ?? null;
  }

  get refreshToken(): string | null {
    return this.profile()?.TokenRefresh ?? null;
  }

  setProfile(profile: UserProfile): void {
    this.profile.set(profile);
    localStorage.setItem(KEY_PROFILE, JSON.stringify(profile));
  }

  seleccionarEmpresa(id: number): void {
    this.empresaIdSel.set(id);
    localStorage.setItem(KEY_EMPRESA, JSON.stringify(id));
    this.sucursales.set([]);
    this.sucursalIdSel.set(null);
    localStorage.removeItem(KEY_SUCURSAL);
  }

  setSucursales(lista: Sucursal[]): void {
    this.sucursales.set(lista);
  }

  seleccionarSucursal(id: number): void {
    this.sucursalIdSel.set(id);
    localStorage.setItem(KEY_SUCURSAL, JSON.stringify(id));
  }

  clear(): void {
    this.profile.set(null);
    this.sucursales.set([]);
    localStorage.removeItem(KEY_PROFILE);
    localStorage.removeItem(KEY_SUCURSAL);
  }

  private read<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
}

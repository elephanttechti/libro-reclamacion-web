import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ActualizarMiembroRequest,
  AgregarMiembroRequest,
  BuscarReclamosRequest,
  Catalogos,
  Dashboard,
  EmpresaMiembro,
  SucursalPublica,
  EmpresaRequest,
  EmpresaUsuario,
  Sucursal,
  SucursalRequest,
  Paginado,
  Reclamo,
  ReclamoResumen,
  RegistrarReclamoRequest,
  RegistroReclamo,
  ResponseEntity,
  Seguimiento,
} from '../models/models';
import { unwrap } from './api';

const API = environment.apiBaseUrl;

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);
  private readonly cache$ = this.http
    .get<ResponseEntity<Catalogos>>(`${API}/Catalogo/all`)
    .pipe(unwrap(), shareReplay(1));

  obtener(): Observable<Catalogos> {
    return this.cache$;
  }
}

@Injectable({ providedIn: 'root' })
export class EmpresaService {
  private readonly http = inject(HttpClient);

  misEmpresas(): Observable<EmpresaUsuario[]> {
    return this.http.get<ResponseEntity<EmpresaUsuario[]>>(`${API}/Empresa/mis-empresas`).pipe(unwrap());
  }

  crear(r: EmpresaRequest): Observable<EmpresaUsuario> {
    return this.http.post<ResponseEntity<EmpresaUsuario>>(`${API}/Empresa`, r).pipe(unwrap());
  }

  actualizar(id: number, r: EmpresaRequest): Observable<EmpresaUsuario> {
    return this.http.put<ResponseEntity<EmpresaUsuario>>(`${API}/Empresa/${id}`, r).pipe(unwrap());
  }

  miembros(id: number): Observable<EmpresaMiembro[]> {
    return this.http.get<ResponseEntity<EmpresaMiembro[]>>(`${API}/Empresa/${id}/miembros`).pipe(unwrap());
  }

  agregarMiembro(id: number, r: AgregarMiembroRequest): Observable<EmpresaMiembro> {
    return this.http.post<ResponseEntity<EmpresaMiembro>>(`${API}/Empresa/${id}/miembros`, r).pipe(unwrap());
  }

  actualizarMiembro(id: number, miembroId: number, r: ActualizarMiembroRequest): Observable<EmpresaMiembro> {
    return this.http
      .put<ResponseEntity<EmpresaMiembro>>(`${API}/Empresa/${id}/miembros/${miembroId}`, r)
      .pipe(unwrap());
  }
}

@Injectable({ providedIn: 'root' })
export class SucursalService {
  private readonly http = inject(HttpClient);

  listar(empresaId: number): Observable<Sucursal[]> {
    return this.http
      .get<ResponseEntity<Sucursal[]>>(`${API}/Sucursal/empresa/${empresaId}`)
      .pipe(unwrap());
  }

  crear(empresaId: number, r: SucursalRequest): Observable<Sucursal> {
    return this.http
      .post<ResponseEntity<Sucursal>>(`${API}/Sucursal/empresa/${empresaId}`, r)
      .pipe(unwrap());
  }

  actualizar(empresaId: number, id: number, r: SucursalRequest): Observable<Sucursal> {
    return this.http
      .put<ResponseEntity<Sucursal>>(`${API}/Sucursal/empresa/${empresaId}/${id}`, r)
      .pipe(unwrap());
  }
}

@Injectable({ providedIn: 'root' })
export class ReclamoService {
  private readonly http = inject(HttpClient);

  buscar(r: BuscarReclamosRequest): Observable<Paginado<ReclamoResumen>> {
    return this.http.post<ResponseEntity<Paginado<ReclamoResumen>>>(`${API}/Reclamo/search`, r).pipe(unwrap());
  }

  dashboard(empresaId: number): Observable<Dashboard> {
    return this.http.get<ResponseEntity<Dashboard>>(`${API}/Reclamo/dashboard/${empresaId}`).pipe(unwrap());
  }

  obtener(id: number): Observable<Reclamo> {
    return this.http.get<ResponseEntity<Reclamo>>(`${API}/Reclamo/${id}`).pipe(unwrap());
  }

  cambiarEstado(id: number, estadoId: number, comentario?: string): Observable<Reclamo> {
    return this.http
      .post<ResponseEntity<Reclamo>>(`${API}/Reclamo/${id}/estado`, { EstadoId: estadoId, Comentario: comentario })
      .pipe(unwrap());
  }

  responder(id: number, respuesta: string): Observable<Reclamo> {
    return this.http
      .post<ResponseEntity<Reclamo>>(`${API}/Reclamo/${id}/responder`, { Respuesta: respuesta })
      .pipe(unwrap());
  }
}

@Injectable({ providedIn: 'root' })
export class PublicoService {
  private readonly http = inject(HttpClient);

  sucursal(uuid: string): Observable<SucursalPublica> {
    return this.http.get<ResponseEntity<SucursalPublica>>(`${API}/Publico/sucursal/${encodeURIComponent(uuid)}`).pipe(unwrap());
  }

  registrar(r: RegistrarReclamoRequest, recaptchaToken: string | null): Observable<RegistroReclamo> {
    let headers = new HttpHeaders();
    if (recaptchaToken) {
      headers = headers.set('X-Recaptcha-Token', recaptchaToken);
    }
    return this.http
      .post<ResponseEntity<RegistroReclamo>>(`${API}/Publico/reclamo`, r, { headers })
      .pipe(unwrap());
  }

  seguimiento(numero: string, codigo: string, recaptchaToken: string | null): Observable<Seguimiento> {
    let headers = new HttpHeaders();
    if (recaptchaToken) {
      headers = headers.set('X-Recaptcha-Token', recaptchaToken);
    }
    return this.http
      .get<ResponseEntity<Seguimiento>>(`${API}/Publico/seguimiento`, { params: { numero, codigo }, headers })
      .pipe(unwrap());
  }
}

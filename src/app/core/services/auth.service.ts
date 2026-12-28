import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ResponseEntity, UserProfile } from '../models/models';
import { unwrap } from './api';
import { SessionService } from './session.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(SessionService);
  private readonly url = `${environment.apiBaseUrl}/Seguridad`;

  /** Intercambia el token de Negocio por la sesion de la app. */
  ssoLogin(token: string): Observable<UserProfile> {
    return this.http
      .post<ResponseEntity<UserProfile>>(`${this.url}/sso-login`, { Token: token })
      .pipe(
        unwrap(),
        tap((p) => this.session.setProfile(p)),
      );
  }

  refresh(): Observable<UserProfile> {
    return this.http
      .post<ResponseEntity<UserProfile>>(`${this.url}/refresh-token`, {
        RefreshToken: this.session.refreshToken,
      })
      .pipe(
        unwrap(),
        tap((p) => this.session.setProfile(p)),
      );
  }

  /** Vuelve a leer las empresas y roles del usuario (tras crear una empresa, por ejemplo). */
  recargarPerfil(): Observable<UserProfile> {
    return this.http.get<ResponseEntity<UserProfile>>(`${this.url}/perfil`).pipe(
      unwrap(),
      tap((p) => {
        const actual = this.session.profile();
        if (actual) {
          this.session.setProfile({ ...actual, Empresas: p.Empresas ?? [] });
        }
      }),
    );
  }

  /** Redirige al login de Negocio enviando como parametro url el endpoint SSO de esta API. */
  redirigirALoginNegocio(): void {
    const base = environment.negocioUrl.replace(/\/+$/, '');
    const ssoUrl = `${this.url}/sso`;
    window.location.href = `${base}/login?url=${encodeURIComponent(ssoUrl)}`;
  }

  logout(irANegocio = false): void {
    this.session.clear();
    if (irANegocio) {
      window.location.href = environment.negocioUrl;
    } else {
      this.redirigirALoginNegocio();
    }
  }
}

import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

declare const grecaptcha: {
  ready(cb: () => void): void;
  execute(siteKey: string, options: { action: string }): Promise<string>;
};

@Injectable({ providedIn: 'root' })
export class RecaptchaService {
  private cargando: Promise<void> | null = null;

  /** En desarrollo permite omitir la verificación si no se configuró la site key. */
  async execute(action: string): Promise<string | null> {
    const key = environment.recaptchaSiteKey;
    if (!key) {
      if (environment.production) {
        throw new Error('No se configuró la clave de reCAPTCHA');
      }
      return null;
    }
    await this.cargarScript(key);
    return new Promise<string>((resolve, reject) => {
      const timeout = window.setTimeout(
        () => reject(new Error('Se agotó el tiempo de verificación de reCAPTCHA')),
        15000,
      );
      grecaptcha.ready(() => {
        grecaptcha.execute(key, { action }).then(
          (token) => {
            window.clearTimeout(timeout);
            if (token) resolve(token);
            else reject(new Error('reCAPTCHA no devolvió un token'));
          },
          (error: unknown) => {
            window.clearTimeout(timeout);
            reject(error);
          },
        );
      });
    });
  }

  private cargarScript(key: string): Promise<void> {
    this.cargando ??= new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(key)}`;
      s.async = true;
      const timeout = window.setTimeout(() => fallo(), 15000);
      const fallo = () => {
        window.clearTimeout(timeout);
        s.onload = null;
        s.onerror = null;
        s.remove();
        this.cargando = null;
        reject(new Error('No se pudo cargar reCAPTCHA'));
      };
      s.onload = () => {
        window.clearTimeout(timeout);
        if (typeof grecaptcha === 'undefined') fallo();
        else resolve();
      };
      s.onerror = fallo;
      document.head.appendChild(s);
    });
    return this.cargando;
  }
}

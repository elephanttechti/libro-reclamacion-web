import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** RUC peruano: 11 digitos, prefijo 10/15/17/20 y digito verificador modulo 11. */
export const rucValidator: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '').trim();
  if (!v) return null;
  if (!/^\d{11}$/.test(v) || !['10', '15', '17', '20'].includes(v.substring(0, 2))) {
    return { ruc: true };
  }
  const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const suma = pesos.reduce((acc, p, i) => acc + p * Number(v[i]), 0);
  const dv = (11 - (suma % 11)) % 10;
  return dv === Number(v[10]) ? null : { ruc: true };
};

/** Lista de correos separados por coma o punto y coma. */
export const emailsValidator: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '').trim();
  if (!v) return null;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return v.split(/[;,]/).map((e) => e.trim()).filter(Boolean).every((e) => re.test(e))
    ? null
    : { emails: true };
};

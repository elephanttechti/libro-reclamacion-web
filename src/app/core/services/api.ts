import { map, Observable } from 'rxjs';
import { ResponseEntity } from '../models/models';

/** Extrae `Data` de la respuesta estandar { Code, Message, Data }. */
export function unwrap<T>() {
  return (source: Observable<ResponseEntity<T>>): Observable<T> => source.pipe(map((r) => r.Data));
}

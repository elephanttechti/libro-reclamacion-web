import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snack = inject(MatSnackBar);

  ok(message: string): void {
    this.snack.open(message, 'Cerrar', { duration: 4000, panelClass: 'snack-ok' });
  }

  error(message: string): void {
    this.snack.open(message, 'Cerrar', { duration: 7000, panelClass: 'snack-error' });
  }
}

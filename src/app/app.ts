import { Component, inject } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterOutlet } from '@angular/router';
import { LoadingService } from './core/services/loading.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatProgressBarModule],
  template: `
    @if (loading.loading()) {
      <mat-progress-bar mode="indeterminate" class="top-bar" />
    }
    <router-outlet />
  `,
  styles: `
    .top-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 2000;
    }
  `,
})
export class App {
  protected readonly loading = inject(LoadingService);
}

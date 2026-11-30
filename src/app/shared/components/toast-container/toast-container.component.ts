import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast toast-' + toast.type">
          <span>{{ toast.message }}</span>
          <button type="button" class="toast-close" (click)="toastService.dismiss(toast.id)">&times;</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      top: 80px;
      right: 1.25rem;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      max-width: 380px;
      width: calc(100vw - 2.5rem);
    }

    .toast {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      border-radius: 10px;
      font-size: 0.88rem;
      font-weight: 500;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14);
      border: 1px solid transparent;
    }

    .toast-success {
      background: #f0fdf4;
      color: #166534;
      border-color: #bbf7d0;
    }

    .toast-error {
      background: #fef2f2;
      color: #991b1b;
      border-color: #fecaca;
    }

    .toast-info {
      background: #f0f9ff;
      color: #075985;
      border-color: #bae6fd;
    }

    .toast-close {
      background: none;
      border: none;
      color: inherit;
      font-size: 1.2rem;
      line-height: 1;
      cursor: pointer;
      padding: 0;
    }
  `]
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}

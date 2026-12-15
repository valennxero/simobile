import { Component, EventEmitter, Input, Output } from '@angular/core';

// Komponen kecil yang dipakai di semua halaman untuk menampilkan
// loading indicator dan pesan error (dengan tombol "Coba lagi") saat memanggil API.
@Component({
  selector: 'app-api-state',
  template: `
    <div class="cached" *ngIf="cached && !loading && !error">
      <ion-icon name="cloud-offline-outline"></ion-icon>
      Mode offline: menampilkan data terakhir yang tersimpan
    </div>
    <div class="state" *ngIf="loading">
      <ion-spinner name="crescent"></ion-spinner>
      <p>{{ message }}</p>
    </div>
    <div class="state error" *ngIf="!loading && error">
      <ion-icon name="cloud-offline-outline"></ion-icon>
      <p>{{ error }}</p>
      <ion-button size="small" (click)="retry.emit()">Coba lagi</ion-button>
    </div>
  `,
  styles: [
    `
      .cached {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        font-size: 13px;
        background: var(--ion-color-warning);
        color: var(--ion-color-warning-contrast);
      }
      .state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 48px 24px;
        text-align: center;
        color: var(--ion-color-medium);
      }
      .state ion-icon {
        font-size: 48px;
      }
      .state.error p {
        color: var(--ion-color-danger);
      }
    `,
  ],
  standalone: false,
})
export class ApiStateComponent {
  @Input() loading = false;
  @Input() error = '';
  @Input() cached = false;
  @Input() message = 'Memuat data...';
  @Output() retry = new EventEmitter<void>();
}

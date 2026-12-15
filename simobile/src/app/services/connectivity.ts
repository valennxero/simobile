import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

// Memantau status koneksi internet perangkat (event 'online' / 'offline' dari browser).
@Injectable({
  providedIn: 'root',
})
export class ConnectivityService {
  private readonly _online$ = new BehaviorSubject<boolean>(navigator.onLine);
  readonly online$ = this._online$.asObservable();
  // Dipancarkan setiap kali koneksi kembali tersedia -> pemicu sinkronisasi otomatis
  readonly reconnected$ = new Subject<void>();

  constructor() {
    window.addEventListener('online', () => {
      this._online$.next(true);
      this.reconnected$.next();
    });
    window.addEventListener('offline', () => this._online$.next(false));
  }

  get isOnline(): boolean {
    return this._online$.value;
  }
}

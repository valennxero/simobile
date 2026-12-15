import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ConnectivityService } from './services/connectivity';
import { LocalDbService } from './services/local-db';

// Jika aplikasi dibuka saat offline total dan belum ada cache produk sama sekali,
// arahkan ke halaman fallback /offline (bukan halaman kosong penuh error).
export const dataAvailableGuard: CanActivateFn = async () => {
  const router = inject(Router);
  if (inject(ConnectivityService).isOnline) return true;
  try {
    if (await inject(LocalDbService).hasProducts()) return true;
  } catch {
    // IndexedDB tidak tersedia -> anggap tidak ada cache
  }
  return router.createUrlTree(['/offline']);
};

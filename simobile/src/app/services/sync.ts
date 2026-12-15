import { Injectable } from '@angular/core';
import { Observable, Subject, catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { ConnectivityService } from './connectivity';
import { ProductService } from './product';
import { TransactionService } from './transaction';
import { BranchService } from './branch';

// Sinkronisasi otomatis: begitu internet kembali, ambil data terbaru dari server
// (otomatis memperbarui cache IndexedDB), lalu beri tahu halaman yang sedang terbuka.
@Injectable({
  providedIn: 'root',
})
export class SyncService {
  private readonly _result$ = new Subject<boolean>();
  /** true = sinkronisasi berhasil, false = gagal */
  readonly result$: Observable<boolean> = this._result$.asObservable();

  constructor(
    connectivity: ConnectivityService,
    private productService: ProductService,
    private transactionService: TransactionService,
    private branchService: BranchService
  ) {
    connectivity.reconnected$
      .pipe(
        switchMap(() =>
          forkJoin([
            this.productService.getAll(),
            this.transactionService.getAll(),
            this.branchService.getAll(),
          ]).pipe(
            map(() => true),
            catchError(() => of(false))
          )
        )
      )
      .subscribe((ok) => this._result$.next(ok));
  }
}

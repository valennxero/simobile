import { Subscription } from 'rxjs';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Transaction } from '../../models/transaction';
import { TransactionService } from '../../services/transaction';
import { SyncService } from '../../services/sync';
import { errorMessage } from '../../services/api-error';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false,
})
export class TransaksiPage {
  riwayat: Transaction[] = [];
  loading = false;
  fromCache = false;
  errorMsg = '';

  constructor(private transactionService: TransactionService, private cdr: ChangeDetectorRef, private syncService: SyncService) {}

  private syncSub?: Subscription;

  ionViewWillEnter() {
    this.load();
    // Saat internet kembali dan sinkronisasi berhasil, muat ulang data terbaru
    this.syncSub = this.syncService.result$.subscribe((ok) => ok && this.load());
  }

  ionViewWillLeave() {
    this.syncSub?.unsubscribe();
  }

  load(event?: Event) {
    this.loading = !event;
    this.errorMsg = '';
    this.transactionService.getAll().subscribe({
      next: (list) => {
        this.fromCache = this.transactionService.fromCache;
        this.riwayat = list;
        this.finish(event);
      },
      error: (err) => {
        this.errorMsg = errorMessage(err);
        this.finish(event);
      },
    });
  }

  private finish(event?: Event) {
    this.loading = false;
    (event?.target as { complete(): void } | null)?.complete();
    this.cdr.markForCheck();
  }
}

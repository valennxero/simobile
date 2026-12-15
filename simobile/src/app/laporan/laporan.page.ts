import { Subscription } from 'rxjs';
import { ChangeDetectorRef, Component } from '@angular/core';
import { TransactionService } from '../services/transaction';
import { SyncService } from '../services/sync';
import { errorMessage } from '../services/api-error';

@Component({
  selector: 'app-laporan',
  templateUrl: './laporan.page.html',
  styleUrls: ['./laporan.page.scss'],
  standalone: false,
})
export class LaporanPage {
  today = new Date();

  totalTransaksi = 0;
  totalOmzet = 0;
  produkTerlaris = '';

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

  load() {
    this.loading = true;
    this.errorMsg = '';
    this.transactionService.getAll().subscribe({
      next: (list) => {
        this.fromCache = this.transactionService.fromCache;
        this.totalTransaksi = this.transactionService.getTodayCount(list);
        this.totalOmzet = this.transactionService.getTodayTotal(list);
        this.produkTerlaris = this.transactionService.getBestSellerToday(list);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMsg = errorMessage(err);
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}

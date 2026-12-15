import { Subscription } from 'rxjs';
import { ChangeDetectorRef, Component } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ProductService } from '../../services/product';
import { TransactionService } from '../../services/transaction';
import { SyncService } from '../../services/sync';
import { errorMessage } from '../../services/api-error';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage {
  today = new Date();

  totalProduk = 0;
  totalTransaksiHariIni = 0;
  omzetHariIni = 0;
  produkTerlaris = '';

  loading = false;
  fromCache = false;
  errorMsg = '';

  constructor(
    private productService: ProductService,
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef,
    private syncService: SyncService
  ) {}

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
    forkJoin({
      products: this.productService.getAll(),
      transactions: this.transactionService.getAll(),
    }).subscribe({
      next: ({ products, transactions }) => {
        this.fromCache = (this.productService.fromCache || this.transactionService.fromCache);
        this.totalProduk = products.length;
        this.totalTransaksiHariIni = this.transactionService.getTodayCount(transactions);
        this.omzetHariIni = this.transactionService.getTodayTotal(transactions);
        this.produkTerlaris = this.transactionService.getBestSellerToday(transactions);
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

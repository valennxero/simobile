import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ProductService } from '../../services/product';
import { TransactionService } from '../../services/transaction';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class DashboardPage {
  today = new Date();
  totalProduk = 0;
  totalTransaksi = 0;
  omzet = 0;
  produkTerlaris = '-';

  constructor(
    private productService: ProductService,
    private transactionService: TransactionService
  ) {}

  ionViewDidEnter() {
    console.log('dashboard masuk');
    this.today = new Date();
    this.totalProduk = this.productService.getAll().length;
    console.log('jumlah produk =', this.totalProduk);
    this.totalTransaksi = this.transactionService.getTodayCount();
    this.omzet = this.transactionService.getTodayTotal();
    this.produkTerlaris = this.transactionService.getBestSellerToday();
  }
}
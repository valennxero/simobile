import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { CartService } from '../../services/cart';
import { ProductService } from '../../services/product';
import { TransactionService } from '../../services/transaction';
import { errorMessage } from '../../services/api-error';

@Component({
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
  standalone: false,
})
export class KeranjangPage {
  constructor(
    public cartService: CartService,
    private transactionService: TransactionService,
    private productService: ProductService,
    private router: Router,
    private alertController: AlertController,
    private cdr: ChangeDetectorRef
  ) { }

  customerName = '';
  customerPhone = '';
  saving = false;

  // Keranjang dibaca dari Local Storage; sesuaikan dengan harga/stok terbaru dari server
  ionViewWillEnter() {
    this.productService.getAll().subscribe({
      next: (list) => {
        this.cartService.syncWith(list);
        this.cdr.markForCheck();
      },
      error: () => {
        // offline / server mati: pakai data keranjang tersimpan apa adanya
      },
    });
  }

  increase(id: number) {
    this.cartService.increaseQty(id);
  }

  decrease(id: number) {
    this.cartService.decreaseQty(id);
  }

  remove(id: number) {
    this.cartService.removeFromCart(id);
  }

  checkout() {
    if (this.cartService.getItems().length === 0 || this.saving) return;

    const customer = {
      name: this.customerName.trim() || 'Pelanggan Umum',
      phone: this.customerPhone.trim(),
    };

    this.saving = true;
    this.transactionService.checkout(this.cartService.getItems(), customer).subscribe({
      next: async (res) => {
        this.cartService.clearCart();
        this.saving = false;
        this.customerName = '';
        this.customerPhone = '';
        this.cdr.markForCheck();
        await this.showAlert(
          'Transaksi Berhasil',
          res.stockUpdated
            ? 'Transaksi telah disimpan ke server.'
            : 'Transaksi tersimpan, tetapi stok produk gagal diperbarui. Periksa stok di menu Produk.',
          () => this.router.navigate(['/tabs/transaksi'])
        );
      },
      error: async (err) => {
        this.saving = false;
        this.cdr.markForCheck();
        await this.showAlert('Transaksi Gagal', errorMessage(err) + ' Keranjang belum dikosongkan, silakan coba lagi.');
      },
    });
  }

  private async showAlert(header: string, message: string, onOk?: () => void) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: [{ text: 'OK', handler: () => onOk?.() }],
    });
    await alert.present();
  }
}

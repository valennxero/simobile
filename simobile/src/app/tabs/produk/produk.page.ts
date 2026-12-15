import { Subscription } from 'rxjs';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { SyncService } from '../../services/sync';
import { errorMessage } from '../../services/api-error';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage {
  defaultImage = 'assets/no-image.svg';
  keyword = '';
  justBumped = false;

  semuaProduk: Product[] = [];
  loading = false;
  fromCache = false;
  errorMsg = '';

  constructor(
    private productService: ProductService,
    public cartService: CartService,
    private router: Router,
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

  // Aplikasi berjalan tanpa zone.js, jadi setelah data dari API tiba kita panggil markForCheck()
  load(event?: Event) {
    this.loading = !event; // pull-to-refresh punya indikator sendiri
    this.errorMsg = '';
    this.productService.getAll().subscribe({
      next: (list) => {
        this.fromCache = this.productService.fromCache;
        this.semuaProduk = list;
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

  get produkList(): Product[] {
    const k = this.keyword.trim().toLowerCase();
    if (!k) return this.semuaProduk;
    return this.semuaProduk.filter((p) => p.name.toLowerCase().includes(k));
  }

  goDetail(id: number) {
    this.router.navigate(['/tabs/produk/detail', id]);
  }

  onImgError(ev: Event) {
    (ev.target as HTMLImageElement).src = this.defaultImage;
  }

  addToCart(product: Product, ev: Event) {
    ev.stopPropagation();
    if (product.stock <= 0) return;
    this.cartService.addToCart(product);
    this.justBumped = true;
    setTimeout(() => {
      this.justBumped = false;
      this.cdr.markForCheck();
    }, 350);
  }
}

import { Subscription } from 'rxjs';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Product } from '../../../models/product';
import { ProductService } from '../../../services/product';
import { CartService } from '../../../services/cart';
import { errorMessage } from '../../../services/api-error';

@Component({
  selector: 'app-produk-detail',
  templateUrl: './produk-detail.page.html',
  styleUrls: ['./produk-detail.page.scss'],
  standalone: false,
})
export class ProdukDetailPage implements OnInit {
  defaultImage = 'assets/no-image.svg';
  produk?: Product;
  id!: number;
  loading = false;
  fromCache = false;
  deleting = false;
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    public cartService: CartService,
    private alertController: AlertController,
    private toastController: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.id = +params['id'];
    });
  }

  // Dimuat ulang setiap halaman dibuka, supaya perubahan dari form edit langsung terlihat
  ionViewWillEnter() {
    this.load();
  }

  load() {
    this.loading = true;
    this.errorMsg = '';
    this.productService.getById(this.id).subscribe({
      next: (p) => {
        this.fromCache = this.productService.fromCache;
        this.produk = p;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.produk = undefined;
        this.errorMsg = errorMessage(err);
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  get untung(): number {
    return this.produk ? this.produk.sellPrice - this.produk.buyPrice : 0;
  }

  onImgError(ev: Event) {
    (ev.target as HTMLImageElement).src = this.defaultImage;
  }

  addToCart() {
    if (this.produk && this.produk.stock > 0) {
      this.cartService.addToCart(this.produk);
    }
  }

  async confirmDelete() {
    if (!this.produk) return;
    const alert = await this.alertController.create({
      header: 'Hapus Produk',
      message: `Hapus "${this.produk.name}" dari server? Tindakan ini tidak bisa dibatalkan.`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        { text: 'Hapus', role: 'destructive', handler: () => this.remove() },
      ],
    });
    await alert.present();
  }

  private remove() {
    this.deleting = true;
    this.productService.remove(this.id).subscribe({
      next: async () => {
        this.deleting = false;
        this.cdr.markForCheck();
        const t = await this.toastController.create({ message: 'Produk berhasil dihapus', duration: 2000 });
        await t.present();
        this.router.navigate(['/tabs/produk']);
      },
      error: async (err) => {
        this.deleting = false;
        this.cdr.markForCheck();
        const t = await this.toastController.create({
          message: 'Gagal menghapus produk. ' + errorMessage(err),
          duration: 4000,
          color: 'danger',
        });
        await t.present();
      },
    });
  }
}

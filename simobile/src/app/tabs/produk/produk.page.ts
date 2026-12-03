
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage {
  defaultImage = '';
  keyword = '';
  justBumped = false;

  // Menampung data produk dari JSON Server
  products: Product[] = [];

  // Status loading dan error
  loading = false;
  errorMessage = '';

  constructor(
    private productService: ProductService,
    public cartService: CartService,
    private router: Router
  ) {}

  // Dipanggil setiap kali halaman Produk dibuka
  ionViewWillEnter() {
    this.loadProducts();
  }

  // Mengambil data produk dari API
  loadProducts() {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getAllFromApi().subscribe({
      next: (data) => {
        console.log('Data produk dari API:', data);

        this.products = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Gagal mengambil data produk:', error);

        this.products = [];
        this.errorMessage = 'Gagal memuat data produk. Periksa koneksi API.';
        this.loading = false;
      },
    });
  }

  // Pencarian produk berdasarkan nama
  get produkList(): Product[] {
    const k = this.keyword.trim().toLowerCase();

    if (!k) {
      return this.products;
    }

    return this.products.filter((p) =>
      p.name.toLowerCase().includes(k)
    );
  }

  // Navigasi ke halaman detail produk
  goDetail(id: number) {
    this.router.navigate(['/tabs/produk/detail', id]);
  }

  // Menambahkan produk ke keranjang
  addToCart(product: Product, ev: Event) {
    ev.stopPropagation();

    if (product.stock <= 0) return;

    this.cartService.addToCart(product);

    this.justBumped = true;

    setTimeout(() => {
      this.justBumped = false;
    }, 350);
  }
}

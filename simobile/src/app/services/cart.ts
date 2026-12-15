import { Injectable } from '@angular/core';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';

const CART_KEY = 'simobile.cart';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private items: CartItem[] = [];

  constructor() {
    this.load();
  }

  // ---- Local Storage: isi keranjang yang belum checkout tidak hilang saat aplikasi ditutup ----
  private load(): void {
    try {
      const raw = localStorage.getItem(CART_KEY);
      this.items = raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      this.items = [];
    }
  }

  private save(): void {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(this.items));
    } catch {
      // penyimpanan penuh / diblokir: abaikan, keranjang tetap jalan di memori
    }
  }

  getItems(): CartItem[] {
    return this.items;
  }

  getItemCount(): number {
    return this.items.reduce((sum, it) => sum + it.qty, 0);
  }

  addToCart(product: Product): void {
    if (product.stock <= 0) return;
    const existing = this.items.find((it) => it.product.id === product.id);
    if (existing) {
      if (existing.qty < product.stock) existing.qty++;
    } else {
      this.items.push({ product, qty: 1 });
    }
    this.save();
  }

  increaseQty(productId: number): void {
    const it = this.items.find((i) => i.product.id === productId);
    if (it && it.qty < it.product.stock) it.qty++;
    this.save();
  }

  decreaseQty(productId: number): void {
    const it = this.items.find((i) => i.product.id === productId);
    if (it) {
      it.qty--;
      if (it.qty <= 0) this.removeFromCart(productId);
    }
    this.save();
  }

  removeFromCart(productId: number): void {
    this.items = this.items.filter((i) => i.product.id !== productId);
    this.save();
  }

  getTotal(): number {
    return this.items.reduce((sum, it) => sum + it.qty * it.product.sellPrice, 0);
  }

  clearCart(): void {
    this.items = [];
    this.save();
  }

  // Samakan isi keranjang dengan data produk terbaru dari server (harga/stok bisa berubah
  // sejak keranjang disimpan). Produk yang sudah dihapus dikeluarkan dari keranjang.
  syncWith(products: Product[]): void {
    this.items = this.items
      .map((it) => {
        const fresh = products.find((p) => p.id === it.product.id);
        return fresh ? { product: fresh, qty: Math.min(it.qty, fresh.stock) } : null;
      })
      .filter((it): it is CartItem => it !== null && it.qty > 0);
    this.save();
  }
}

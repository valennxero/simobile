import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import { Product } from '../models/product';
import { Transaction } from '../models/transaction';
import { Branch } from '../models/branch';

// Sama seperti Dexieservice di praktikum: class yang `extends Dexie`, tabel didefinisikan lewat
// this.version(1).stores({...}). Dipakai sebagai cache IndexedDB agar data bisa dibaca saat offline.
@Injectable({ providedIn: 'root' })
export class Dexieservice extends Dexie {
  products: Dexie.Table<Product, number>;
  transactions: Dexie.Table<Transaction, number>;
  branches: Dexie.Table<Branch, number>;
  meta: Dexie.Table<{ key: string; value: string }, string>;

  constructor() {
    super('simobile-db');
    this.version(1).stores({
      products: 'id, name, category',
      transactions: 'id, date',
      branches: 'id',
      meta: 'key',
    });
    this.products = this.table('products');
    this.transactions = this.table('transactions');
    this.branches = this.table('branches');
    this.meta = this.table('meta');
  }

  // ---- Produk ----
  async replaceProducts(list: Product[]): Promise<void> {
    await this.transaction('rw', this.products, this.meta, async () => {
      await this.products.clear();
      await this.products.bulkPut(list);
      await this.meta.put({ key: 'productsSyncedAt', value: new Date().toISOString() });
    });
  }
  getProducts(): Promise<Product[]> {
    return this.products.toArray();
  }
  getProduct(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }
  async putProduct(p: Product): Promise<void> {
    await this.products.put(p);
  }
  async deleteProduct(id: number): Promise<void> {
    await this.products.delete(id);
  }
  async hasProducts(): Promise<boolean> {
    return (await this.products.count()) > 0;
  }
  async getLastSync(): Promise<string | undefined> {
    return (await this.meta.get('productsSyncedAt'))?.value;
  }

  // ---- Transaksi ----
  async replaceTransactions(list: Transaction[]): Promise<void> {
    await this.transaction('rw', this.transactions, async () => {
      await this.transactions.clear();
      await this.transactions.bulkPut(list);
    });
  }
  async getTransactions(): Promise<Transaction[]> {
    // terbaru dulu, sama seperti urutan dari server
    return (await this.transactions.toArray()).sort((a, b) => b.id - a.id);
  }
  getTransaction(id: number): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  // ---- Cabang ----
  async replaceBranches(list: Branch[]): Promise<void> {
    await this.transaction('rw', this.branches, async () => {
      await this.branches.clear();
      await this.branches.bulkPut(list);
    });
  }
  getBranches(): Promise<Branch[]> {
    return this.branches.toArray();
  }
}

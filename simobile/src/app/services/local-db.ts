import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import { Product } from '../models/product';
import { Transaction } from '../models/transaction';
import { Branch } from '../models/branch';

// Database IndexedDB (lewat Dexie) untuk cache data agar bisa dibaca saat offline.
class SimobileDb extends Dexie {
  products!: Table<Product, number>;
  transactions!: Table<Transaction, number>;
  branches!: Table<Branch, number>;
  meta!: Table<{ key: string; value: string }, string>;

  constructor() {
    super('simobile-db');
    this.version(1).stores({
      products: 'id, name, category',
      transactions: 'id, date',
      branches: 'id',
      meta: 'key',
    });
  }
}

@Injectable({
  providedIn: 'root',
})
export class LocalDbService {
  private db = new SimobileDb();

  // ---- Produk ----
  async replaceProducts(list: Product[]): Promise<void> {
    await this.db.transaction('rw', this.db.products, this.db.meta, async () => {
      await this.db.products.clear();
      await this.db.products.bulkPut(list);
      await this.db.meta.put({ key: 'productsSyncedAt', value: new Date().toISOString() });
    });
  }
  getProducts(): Promise<Product[]> {
    return this.db.products.toArray();
  }
  getProduct(id: number): Promise<Product | undefined> {
    return this.db.products.get(id);
  }
  async putProduct(p: Product): Promise<void> {
    await this.db.products.put(p);
  }
  async deleteProduct(id: number): Promise<void> {
    await this.db.products.delete(id);
  }
  async hasProducts(): Promise<boolean> {
    return (await this.db.products.count()) > 0;
  }
  async getLastSync(): Promise<string | undefined> {
    return (await this.db.meta.get('productsSyncedAt'))?.value;
  }

  // ---- Transaksi ----
  async replaceTransactions(list: Transaction[]): Promise<void> {
    await this.db.transaction('rw', this.db.transactions, async () => {
      await this.db.transactions.clear();
      await this.db.transactions.bulkPut(list);
    });
  }
  async getTransactions(): Promise<Transaction[]> {
    // terbaru dulu, sama seperti urutan dari server
    return (await this.db.transactions.toArray()).sort((a, b) => b.id - a.id);
  }
  getTransaction(id: number): Promise<Transaction | undefined> {
    return this.db.transactions.get(id);
  }

  // ---- Cabang ----
  async replaceBranches(list: Branch[]): Promise<void> {
    await this.db.transaction('rw', this.db.branches, async () => {
      await this.db.branches.clear();
      await this.db.branches.bulkPut(list);
    });
  }
  getBranches(): Promise<Branch[]> {
    return this.db.branches.toArray();
  }
}

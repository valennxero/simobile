import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, from, of, switchMap, tap, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { CartItem } from '../models/cart-item';
import { Customer, Transaction } from '../models/transaction';
import { Dexieservice } from './dexieservice';
import { ApiResult, postForm } from './api-form';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly base = environment.apiUrl;

  fromCache = false;

  constructor(private http: HttpClient, private localDb: Dexieservice) {}

  // Response berupa JSON bersarang: tiap transaksi punya `customer` (objek) dan `items` (array)
  getAll(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.base}/transactions.php`).pipe(
      tap((list) => {
        this.fromCache = false;
        this.localDb.replaceTransactions(list).catch(() => undefined);
      }),
      catchError((err) =>
        from(this.localDb.getTransactions().catch(() => [] as Transaction[])).pipe(
          switchMap((cached) => {
            if (cached.length) {
              this.fromCache = true;
              return of(cached);
            }
            return throwError(() => err);
          })
        )
      )
    );
  }

  getById(id: number): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.base}/transaction_detail.php`, { params: { id } }).pipe(
      tap(() => (this.fromCache = false)),
      catchError((err) => {
        if (err instanceof HttpErrorResponse && err.status === 404) return throwError(() => err);
        return from(this.localDb.getTransaction(id).catch(() => undefined)).pipe(
          switchMap((cached) => {
            if (cached) {
              this.fromCache = true;
              return of(cached);
            }
            return throwError(() => err);
          })
        );
      })
    );
  }

  // new_transaction.php menyimpan transaksi, item, dan pengurangan stok dalam satu proses (atomik).
  // Daftar item dikirim sebagai string JSON; nama dan harga produk diambil server dari database.
  checkout(cartItems: CartItem[], customer: Customer): Observable<ApiResult> {
    const items = cartItems.map((ci) => ({ productId: ci.product.id, qty: ci.qty }));
    return postForm(this.http, `${this.base}/new_transaction.php`, {
      customer_name: customer.name,
      customer_phone: customer.phone,
      items: JSON.stringify(items),
    });
  }

  // ---- Ringkasan harian (dihitung dari daftar transaksi yang sudah dimuat) ----
  private isToday(d: string | Date): boolean {
    if (!d) return false;
    const dateObj = new Date(d);
    const today = new Date();
    return (
      dateObj.getFullYear() === today.getFullYear() &&
      dateObj.getMonth() === today.getMonth() &&
      dateObj.getDate() === today.getDate()
    );
  }

  getTodayCount(list: Transaction[]): number {
    return list.filter((t) => this.isToday(t.date)).length;
  }

  getTodayTotal(list: Transaction[]): number {
    return list.filter((t) => this.isToday(t.date)).reduce((sum, t) => sum + t.total, 0);
  }

  getBestSellerToday(list: Transaction[]): string {
    const tally: { [name: string]: number } = {};
    list
      .filter((t) => this.isToday(t.date))
      .forEach((t) => t.items.forEach((i) => (tally[i.productName] = (tally[i.productName] || 0) + i.qty)));

    const names = Object.keys(tally);
    if (names.length === 0) return '-';

    return names.reduce((best, name) => (tally[name] > tally[best] ? name : best), names[0]);
  }
}

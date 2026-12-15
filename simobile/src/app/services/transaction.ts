import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, from, map, of, switchMap, tap, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { CartItem } from '../models/cart-item';
import { CheckoutResult, Customer, Transaction, TransactionItem } from '../models/transaction';
import { ProductService } from './product';
import { LocalDbService } from './local-db';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly url = `${environment.apiUrl}/transactions`;

  fromCache = false;

  constructor(
    private http: HttpClient,
    private productService: ProductService,
    private localDb: LocalDbService
  ) {}

  getAll(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.url}?_sort=id&_order=desc`).pipe(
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
    return this.http.get<Transaction>(`${this.url}/${id}`).pipe(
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

  checkout(cartItems: CartItem[], customer: Customer): Observable<CheckoutResult> {
    const items: TransactionItem[] = cartItems.map((ci) => ({
      productId: ci.product.id,
      productName: ci.product.name,
      qty: ci.qty,
      price: ci.product.sellPrice,
    }));
    const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);
    const body = { date: new Date().toISOString(), customer, items, total };

    return this.http.post<Transaction>(this.url, body).pipe(
      switchMap((saved) =>
        forkJoin(cartItems.map((ci) => this.productService.reduceStock(ci.product.id, ci.qty))).pipe(
          map(() => ({ transaction: saved, stockUpdated: true })),
          catchError(() => of({ transaction: saved, stockUpdated: false }))
        )
      )
    );
  }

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

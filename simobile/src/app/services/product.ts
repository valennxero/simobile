import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, from, of, switchMap, tap, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { Product } from '../models/product';
import { LocalDbService } from './local-db';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly url = `${environment.apiUrl}/products`;

  fromCache = false;

  constructor(private http: HttpClient, private localDb: LocalDbService) {}

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.url).pipe(
      tap((list) => {
        this.fromCache = false;
        this.localDb.replaceProducts(list).catch(() => undefined);
      }),
      catchError((err) =>
        from(this.localDb.getProducts().catch(() => [] as Product[])).pipe(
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

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.url}/${id}`).pipe(
      tap(() => (this.fromCache = false)),
      catchError((err) => {
        if (err instanceof HttpErrorResponse && err.status === 404) return throwError(() => err);
        return from(this.localDb.getProduct(id).catch(() => undefined)).pipe(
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

  add(data: Omit<Product, 'id'>): Observable<Product> {
    return this.http
      .post<Product>(this.url, data)
      .pipe(tap((p) => this.localDb.putProduct(p).catch(() => undefined)));
  }

  update(id: number, data: Omit<Product, 'id'>): Observable<Product> {
    return this.http
      .put<Product>(`${this.url}/${id}`, { id, ...data })
      .pipe(tap((p) => this.localDb.putProduct(p).catch(() => undefined)));
  }

  remove(id: number): Observable<object> {
    return this.http
      .delete(`${this.url}/${id}`)
      .pipe(tap(() => this.localDb.deleteProduct(id).catch(() => undefined)));
  }

  reduceStock(id: number, qty: number): Observable<Product> {
    return this.http.get<Product>(`${this.url}/${id}`).pipe(
      switchMap((p) => this.http.patch<Product>(`${this.url}/${id}`, { stock: Math.max(0, p.stock - qty) })),
      tap((p) => this.localDb.putProduct(p).catch(() => undefined))
    );
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, from, of, switchMap, tap, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { Product } from '../models/product';
import { Dexieservice } from './dexieservice';
import { ApiResult, postForm } from './api-form';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly base = environment.apiUrl;

  // true jika data terakhir yang dimuat berasal dari cache IndexedDB (sedang offline)
  fromCache = false;

  constructor(private http: HttpClient, private localDb: Dexieservice) {}

  // Online: ambil dari server lalu perbarui cache IndexedDB.
  // Offline / server tidak terjangkau: tampilkan daftar produk terakhir dari cache.
  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/products.php`).pipe(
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
    return this.http.get<Product>(`${this.base}/product_detail.php`, { params: { id } }).pipe(
      tap(() => (this.fromCache = false)),
      catchError((err) => {
        // 404 berarti produk memang tidak ada di server -> jangan ambil dari cache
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

  // Tambah / ubah / hapus / upload foto butuh koneksi ke server; cache ikut diperbarui setelah berhasil.
  // Pola request sama dengan service Food di praktikum (POST form-urlencoded, hasil {result: 'success'}).
  add(data: Omit<Product, 'id'>): Observable<ApiResult> {
    return postForm(this.http, `${this.base}/new_product.php`, this.fields(data)).pipe(
      tap((res) => this.localDb.putProduct({ ...data, id: res.id as number }).catch(() => undefined))
    );
  }

  update(id: number, data: Omit<Product, 'id'>): Observable<ApiResult> {
    return postForm(this.http, `${this.base}/update_product.php`, { id, ...this.fields(data) }).pipe(
      tap(() => this.localDb.putProduct({ ...data, id }).catch(() => undefined))
    );
  }

  remove(id: number): Observable<ApiResult> {
    return postForm(this.http, `${this.base}/delete_product.php`, { id }).pipe(
      tap(() => this.localDb.deleteProduct(id).catch(() => undefined))
    );
  }

  // Foto dari kamera (base64) diunggah ke folder images/ di server (upload_image.php, seperti di praktikum)
  uploadImage(name: string, base64: string): Observable<ApiResult> {
    return postForm(this.http, `${this.base}/upload_image.php`, { name, base64 });
  }

  // Alamat file hasil upload; nama file dibuat sama dengan aturan di upload_image.php
  imageUrlFor(name: string): string {
    return `${this.base}/images/${name.replace(/[^A-Za-z0-9_-]/g, '_')}.png`;
  }

  private fields(data: Omit<Product, 'id'>) {
    return {
      name: data.name,
      category: data.category,
      buy_price: data.buyPrice,
      sell_price: data.sellPrice,
      stock: data.stock,
      image_url: data.imageUrl ?? '',
    };
  }
}

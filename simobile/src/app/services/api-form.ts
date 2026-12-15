import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface ApiResult {
  result: string; // 'success' | 'error' | 'fail'
  message?: string;
  error?: string;
  id?: number;
}

// Pola yang sama dengan service Food di praktikum: POST dengan Content-Type
// application/x-www-form-urlencoded dan body dari URLSearchParams.
// Jika server menjawab result bukan 'success', dilempar sebagai error agar ditangani di subscribe({ error }).
export function postForm(
  http: HttpClient,
  url: string,
  fields: Record<string, string | number>
): Observable<ApiResult> {
  const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
  const body = new URLSearchParams();
  Object.entries(fields).forEach(([key, value]) => body.set(key, String(value)));

  return http.post<ApiResult>(url, body.toString(), { headers }).pipe(
    map((res) => {
      if (res.result !== 'success') {
        throw new Error(res.message ?? res.error ?? 'Permintaan ditolak server.');
      }
      return res;
    })
  );
}

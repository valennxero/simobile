import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, from, of, switchMap, tap, throwError } from 'rxjs';
import { Branch } from '../models/branch';
import { Dexieservice } from './dexieservice';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BranchService {
  private readonly url = `${environment.apiUrl}/branches.php`;
  fromCache = false;

  constructor(private http: HttpClient, private localDb: Dexieservice) {}

  getAll(): Observable<Branch[]> {
    return this.http.get<Branch[]>(this.url).pipe(
      tap((list) => {
        this.fromCache = false;
        this.localDb.replaceBranches(list).catch(() => undefined);
      }),
      catchError((err) =>
        from(this.localDb.getBranches().catch(() => [] as Branch[])).pipe(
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
}

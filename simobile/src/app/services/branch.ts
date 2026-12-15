import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, from, of, switchMap, tap, throwError } from 'rxjs';
import { Branch } from '../models/branch';
import { LocalDbService } from './local-db';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BranchService {
  private readonly url = `${environment.apiUrl}/branches`;
  fromCache = false;

  constructor(private http: HttpClient, private localDb: LocalDbService) {}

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

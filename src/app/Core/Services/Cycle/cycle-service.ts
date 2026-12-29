import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Barn } from './cycle-math';

export interface CycleInput {
  name: string;
  number: string | null;
  companyName: string | null;
  startedAt: string | null;
  barns: Barn[];
}

export interface Cycle extends CycleInput {
  id: number;
  startedAt: string;
  endedAt: string | null;
  updatedAt: string;
}

const TOKEN_KEY = 'alzainhom_cycle_token';

@Injectable({ providedIn: 'root' })
export class CycleService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/Cycle`;

  get signedIn(): boolean {
    return !!this.token;
  }

  signIn(phoneNumber: string, password: string): Observable<{ token: string; fullName: string }> {
    return this.http
      .post<{ token: string; fullName: string }>(`${this.url}/auth`, { phoneNumber, password })
      .pipe(tap((result) => localStorage.setItem(TOKEN_KEY, result.token)));
  }

  signOut(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  list(): Observable<Cycle[]> {
    return this.http.get<Cycle[]>(this.url, this.options());
  }

  save(id: number | null, cycle: CycleInput): Observable<Cycle> {
    return id === null
      ? this.http.post<Cycle>(this.url, cycle, this.options())
      : this.http.put<Cycle>(`${this.url}/${id}`, cycle, this.options());
  }

  end(id: number, endedAt: string): Observable<Cycle> {
    return this.http.post<Cycle>(`${this.url}/${id}/end`, { endedAt }, this.options());
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`, this.options());
  }

  private get token(): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(TOKEN_KEY);
  }

  private options() {
    return { headers: new HttpHeaders({ Authorization: `Bearer ${this.token}` }) };
  }
}

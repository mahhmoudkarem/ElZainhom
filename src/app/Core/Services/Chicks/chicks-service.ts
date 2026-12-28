import { environment } from '../../../../environments/environment';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Chicks } from '../../../Shared/Interfaces/Chicks/chicks';

@Injectable({
  providedIn: 'root'
})
export class ChicksService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/Chicks`;

  /**
   * Get all chicks
   */
  getAllChicks(): Observable<Chicks[]> {
    return this.http.get<Chicks[]>(this.apiUrl);
  }

  /**
   * Get chick by id
   */
  getChickById(id: number): Observable<Chicks> {
    return this.http.get<Chicks>(`${this.apiUrl}/${id}`);
  }

}
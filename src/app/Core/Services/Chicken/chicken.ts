import { environment } from '../../../../environments/environment';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Chicken } from '../../../Shared/Interfaces/Chicken/chicken';

@Injectable({
  providedIn: 'root'
})
export class ChickenService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/Chicken`;

  getAllChickens(): Observable<Chicken[]> {

    return this.http.get<Chicken[]>(this.apiUrl);

  }

  getChickenById(id: number): Observable<Chicken> {

    return this.http.get<Chicken>(
      `${this.apiUrl}/${id}`
    );

  }

}
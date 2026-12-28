import { environment } from '../../../../environments/environment';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IRawMaterial } from '../../../Shared/Interfaces/RawMaterials/irow-matrials';


@Injectable({
  providedIn: 'root'
})
export class RawMaterialsService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/RawMaterial`;

  // ==================== Raw Materials ====================

  /**
   * Get all raw materials
   */
  getAllRawMaterials(): Observable<IRawMaterial[]> {
    return this.http.get<IRawMaterial[]>(
      this.apiUrl
    );
  }

  /**
   * Get raw material by id
   */
  getRawMaterialById(id: number): Observable<IRawMaterial> {
    return this.http.get<IRawMaterial>(
      `${this.apiUrl}/${id}`
    );
  }

}
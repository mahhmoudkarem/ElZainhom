import { environment } from '../../../../environments/environment';

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IMedicineCategory } from '../../../Shared/Interfaces/Medicine/imedicine-category';
import { IMedicineProduct } from '../../../Shared/Interfaces/Medicine/imedicine-product';


@Injectable({
  providedIn: 'root'
})
export class MedicineService {

  private readonly http = inject(HttpClient);

  private readonly medicinesApiUrl =
    `${environment.apiUrl}/api/Medicine`;

  private readonly categoriesApiUrl =
    `${environment.apiUrl}/api/MedicineCategory`;

  // ==================== Medicine Categories ====================

  /**
   * Get all medicine categories
   */
  getAllCategories(): Observable<IMedicineCategory[]> {
    return this.http.get<IMedicineCategory[]>(
      this.categoriesApiUrl
    );
  }

  /**
   * Get medicine category by id
   */
  getCategoryById(
    id: number
  ): Observable<IMedicineCategory> {
    return this.http.get<IMedicineCategory>(
      `${this.categoriesApiUrl}/${id}`
    );
  }

  // ==================== Medicines ====================

  /**
   * Get all medicines
   */
  getAllMedicines(): Observable<IMedicineProduct[]> {
    return this.http.get<IMedicineProduct[]>(
      this.medicinesApiUrl
    );
  }

  /**
   * Get medicines by category
   */
  getMedicinesByCategory(
    categoryId: number
  ): Observable<IMedicineProduct[]> {
    return this.http.get<IMedicineProduct[]>(
      `${this.medicinesApiUrl}/category/${categoryId}`
    );
  }

  /**
   * Get medicine by id
   */
  getMedicineById(
    id: number
  ): Observable<IMedicineProduct> {
    return this.http.get<IMedicineProduct>(
      `${this.medicinesApiUrl}/${id}`
    );
  }

}

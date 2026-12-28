import { environment } from '../../../../environments/environment';

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { FeedCompany } from '../../../Shared/Interfaces/Feed/feed-company';
import { FeedType } from '../../../Shared/Interfaces/Feed/feed-type';
import { FeedProduct } from '../../../Shared/Interfaces/Feed/feed-product';
import { FeedNews } from '../../../Shared/Interfaces/Feed/feed-news';

@Injectable({
  providedIn: 'root'
})
export class FeedService {

  private readonly http = inject(HttpClient);

  private readonly companiesApiUrl =
    `${environment.apiUrl}/api/FeedCompany`;

  private readonly typesApiUrl =
    `${environment.apiUrl}/api/FeedType`;

  private readonly productsApiUrl =
    `${environment.apiUrl}/api/FeedProduct`;

  private readonly newsApiUrl =
    `${environment.apiUrl}/api/FeedNews`;

  // ==================== Feed Companies ====================

  getAllFeedCompanies(): Observable<FeedCompany[]> {
    return this.http.get<FeedCompany[]>(
      this.companiesApiUrl
    );
  }

  getFeedCompanyById(id: number): Observable<FeedCompany> {
    return this.http.get<FeedCompany>(
      `${this.companiesApiUrl}/${id}`
    );
  }

  // ==================== Feed Types ====================

  getAllFeedTypes(): Observable<FeedType[]> {
    return this.http.get<FeedType[]>(
      this.typesApiUrl
    );
  }

  getFeedTypeById(id: number): Observable<FeedType> {
    return this.http.get<FeedType>(
      `${this.typesApiUrl}/${id}`
    );
  }

  // ==================== Feed Products ====================

  getAllFeedProducts(): Observable<FeedProduct[]> {
    return this.http.get<FeedProduct[]>(
      this.productsApiUrl
    );
  }

  getFeedProductById(id: number): Observable<FeedProduct> {
    return this.http.get<FeedProduct>(
      `${this.productsApiUrl}/${id}`
    );
  }

  // ==================== Feed News ====================

  /**
   * Get published feed news for website
   */
  getPublishedFeedNews(): Observable<FeedNews[]> {
    return this.http.get<FeedNews[]>(
      `${this.newsApiUrl}/published`
    );
  }

}

import { environment } from '../../../../environments/environment';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserCreate } from '../../../Shared/Interfaces/User/user-create';
import { User } from '../../../Shared/Interfaces/User/user';
import { UserUpdate } from '../../../Shared/Interfaces/User/user-update';



@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly apiUrl = `${environment.apiUrl}/api/User`;

  constructor(private http: HttpClient) {}

  // =========================
  // Welcome - Login
  // =========================

  login(user: UserCreate): Observable<User> {
    return this.http.post<User>(
      `${this.apiUrl}/Login`,
      user
    );
  }

  // =========================
  // Admin Dashboard
  // =========================

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(
      this.apiUrl
    );
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(
      `${this.apiUrl}/${id}`
    );
  }

  addUser(user: UserCreate): Observable<User> {
    return this.http.post<User>(
      this.apiUrl,
      user
    );
  }

  updateUser(id: number, user: UserUpdate): Observable<User> {
    return this.http.put<User>(
      `${this.apiUrl}/${id}`,
      user
    );
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
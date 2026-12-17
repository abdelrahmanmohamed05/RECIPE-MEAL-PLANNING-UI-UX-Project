import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Favorite } from '../models/favorite';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private url = `${environment.apiUrl}/favorites`;

  constructor(private http: HttpClient) {}

  getByUser(userId: number): Observable<Favorite[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<Favorite[]>(this.url, { params });
  }

  // Returns [] or [favorite] for this user and recipe.
  find(userId: number, recipeId: number): Observable<Favorite[]> {
    const params = new HttpParams().set('userId', userId).set('recipeId', recipeId);
    return this.http.get<Favorite[]>(this.url, { params });
  }

  add(userId: number, recipeId: number): Observable<Favorite> {
    return this.http.post<Favorite>(this.url, { userId, recipeId });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

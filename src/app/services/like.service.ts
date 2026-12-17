import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Like } from '../models/like';

@Injectable({ providedIn: 'root' })
export class LikeService {
  private url = `${environment.apiUrl}/likes`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Like[]> {
    return this.http.get<Like[]>(this.url);
  }

  getByRecipe(recipeId: number): Observable<Like[]> {
    const params = new HttpParams().set('recipeId', recipeId);
    return this.http.get<Like[]>(this.url, { params });
  }

  like(userId: number, recipeId: number): Observable<Like> {
    return this.http.post<Like>(this.url, { userId, recipeId });
  }

  unlike(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

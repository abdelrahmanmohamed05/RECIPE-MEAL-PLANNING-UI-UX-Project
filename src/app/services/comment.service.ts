import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { RecipeComment } from '../models/comment';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private url = `${environment.apiUrl}/comments`;

  constructor(private http: HttpClient) {}

  // Newest comments first
  getByRecipe(recipeId: number): Observable<RecipeComment[]> {
    const params = new HttpParams().set('recipeId', recipeId).set('_sort', 'id').set('_order', 'desc');
    return this.http.get<RecipeComment[]>(this.url, { params });
  }

  add(comment: RecipeComment): Observable<RecipeComment> {
    return this.http.post<RecipeComment>(this.url, comment);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

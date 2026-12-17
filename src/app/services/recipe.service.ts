import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Recipe } from '../models/recipe';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private url = `${environment.apiUrl}/recipes`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(this.url);
  }

  getById(id: number): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.url}/${id}`);
  }

  // Recipes posted by one user (for the profile page)
  getByUser(userId: number): Observable<Recipe[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<Recipe[]>(this.url, { params });
  }

  create(recipe: Recipe): Observable<Recipe> {
    return this.http.post<Recipe>(this.url, recipe);
  }

  update(id: number, recipe: Recipe): Observable<Recipe> {
    return this.http.put<Recipe>(`${this.url}/${id}`, { ...recipe, id });
  }

  // JSON Server also removes favorites, meal plans, likes, comments and reviews
  // that point to this recipe (recipeId).
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

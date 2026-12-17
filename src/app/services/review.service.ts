import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Review } from '../models/review';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private url = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Review[]> {
    return this.http.get<Review[]>(this.url);
  }

  // Newest reviews first
  getByRecipe(recipeId: number): Observable<Review[]> {
    const params = new HttpParams().set('recipeId', recipeId).set('_sort', 'id').set('_order', 'desc');
    return this.http.get<Review[]>(this.url, { params });
  }

  add(review: Review): Observable<Review> {
    return this.http.post<Review>(this.url, review);
  }

  update(review: Review): Observable<Review> {
    return this.http.put<Review>(`${this.url}/${review.id}`, review);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  // Average stars of a list of reviews (0 when there are none)
  static average(reviews: Review[]): number {
    if (reviews.length === 0) {
      return 0;
    }
    return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  }
}

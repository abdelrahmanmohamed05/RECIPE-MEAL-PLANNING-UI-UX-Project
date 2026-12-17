import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MealPlan } from '../models/meal-plan';

@Injectable({ providedIn: 'root' })
export class MealPlanService {
  private url = `${environment.apiUrl}/mealPlans`;

  constructor(private http: HttpClient) {}

  getByUser(userId: number): Observable<MealPlan[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<MealPlan[]>(this.url, { params });
  }

  add(plan: MealPlan): Observable<MealPlan> {
    return this.http.post<MealPlan>(this.url, plan);
  }

  update(plan: MealPlan): Observable<MealPlan> {
    return this.http.put<MealPlan>(`${this.url}/${plan.id}`, plan);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

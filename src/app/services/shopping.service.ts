import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ShoppingItem } from '../models/shopping-item';

@Injectable({ providedIn: 'root' })
export class ShoppingService {
  private url = `${environment.apiUrl}/shoppingItems`;

  constructor(private http: HttpClient) {}

  getByUser(userId: number): Observable<ShoppingItem[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<ShoppingItem[]>(this.url, { params });
  }

  add(item: ShoppingItem): Observable<ShoppingItem> {
    return this.http.post<ShoppingItem>(this.url, item);
  }

  setPurchased(id: number, purchased: boolean): Observable<ShoppingItem> {
    return this.http.patch<ShoppingItem>(`${this.url}/${id}`, { purchased });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

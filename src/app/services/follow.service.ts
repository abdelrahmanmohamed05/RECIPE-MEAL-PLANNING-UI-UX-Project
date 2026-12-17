import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Follow } from '../models/follow';

@Injectable({ providedIn: 'root' })
export class FollowService {
  private url = `${environment.apiUrl}/follows`;

  constructor(private http: HttpClient) {}

  // People who follow this user
  getFollowers(userId: number): Observable<Follow[]> {
    const params = new HttpParams().set('followingId', userId);
    return this.http.get<Follow[]>(this.url, { params });
  }

  // People this user follows
  getFollowing(userId: number): Observable<Follow[]> {
    const params = new HttpParams().set('followerId', userId);
    return this.http.get<Follow[]>(this.url, { params });
  }

  follow(followerId: number, followingId: number): Observable<Follow> {
    return this.http.post<Follow>(this.url, { followerId, followingId });
  }

  unfollow(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

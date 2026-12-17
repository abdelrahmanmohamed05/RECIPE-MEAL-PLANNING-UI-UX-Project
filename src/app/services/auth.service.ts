import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, of, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoggedInUser, User } from '../models/user';

// Demo-only authentication: users are stored in JSON Server, no JWT, no hashing.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private url = `${environment.apiUrl}/users`;
  private storageKey = 'currentUser';

  currentUser: LoggedInUser | null = this.readStoredUser();

  constructor(private http: HttpClient) {}

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  get userId(): number {
    return this.currentUser ? this.currentUser.id : 0;
  }

  // Returns the user if email + password match, otherwise null.
  login(email: string, password: string): Observable<LoggedInUser | null> {
    const params = new HttpParams().set('email', email).set('password', password);
    return this.http.get<User[]>(this.url, { params }).pipe(
      map((users) => {
        if (users.length === 0) {
          return null;
        }
        const user: LoggedInUser = {
          id: users[0].id!,
          username: users[0].username,
          email: users[0].email,
        };
        this.currentUser = user;
        localStorage.setItem(this.storageKey, JSON.stringify(user));
        return user;
      }),
    );
  }

  // Returns the new user, or null if the email is already registered.
  register(user: User): Observable<User | null> {
    const params = new HttpParams().set('email', user.email);
    return this.http.get<User[]>(this.url, { params }).pipe(
      switchMap((existing) => (existing.length > 0 ? of(null) : this.http.post<User>(this.url, user))),
    );
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem(this.storageKey);
  }

  private readStoredUser(): LoggedInUser | null {
    const saved = localStorage.getItem(this.storageKey);
    return saved ? (JSON.parse(saved) as LoggedInUser) : null;
  }
}

// users: id, username, email, password (demo only - never use a real password)
export interface User {
  id?: number;
  username: string;
  email: string;
  password: string;
}

// What we keep in localStorage after login (no password).
export interface LoggedInUser {
  id: number;
  username: string;
  email: string;
}

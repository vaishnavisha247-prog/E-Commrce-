import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UserResponse } from '../interface/model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor() { }


  private http = inject(HttpClient);
  private BASE = 'http://localhost:8181/api/users';
 
  getMyProfile(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.BASE}/me`, { withCredentials: true });
  }
 
  getAllUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.BASE}/all`, { withCredentials: true });
  }
 
  getUserById(id: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.BASE}/${id}`, { withCredentials: true });
  }
 
 /* deleteUser(id: string): Observable<string> {
    const safeId = encodeURIComponent((id ?? '').trim());
    return this.http.delete<string>(`${this.BASE}/delete/${safeId}`, { withCredentials: true, responseType: 'text' as 'json' });
  }*/


  deleteUser(id:string) : Observable<string>{
    return this.http.delete<string>(`${this.BASE}/delete/${id}`, { withCredentials: true, responseType: 'text' as 'json' });  
  }
 
  deleteMyAccount(): Observable<string> {
    return this.http.delete<string>(`${this.BASE}/me`, { withCredentials: true, responseType: 'text' as 'json' });
  }
}

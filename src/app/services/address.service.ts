import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AddressRequest, AddressResponse } from '../interface/model';

@Injectable({
  providedIn: 'root'
})
export class AddressService {

  private http = inject(HttpClient);
  private BASE = 'http://localhost:8181/api/address';
 
  addAddress(req: AddressRequest): Observable<AddressResponse> {
    return this.http.post<AddressResponse>(`${this.BASE}/add-address`, req, { withCredentials: true });
  }

  getAll(): Observable<AddressResponse[]>{
    return this.http.get<AddressResponse[]>(`${this.BASE}/my-addresses`,{withCredentials:true})
  }
 
  getById(id: number): Observable<AddressResponse> {
    return this.http.get<AddressResponse>(`${this.BASE}/${id}`, { withCredentials: true });
  }
 
  update(id: number, req: AddressRequest): Observable<AddressResponse> {
    return this.http.put<AddressResponse>(`${this.BASE}/${id}`, req, { withCredentials: true });
  }
 
  delete(id: number): Observable<string> {
    return this.http.delete<string>(`${this.BASE}/${id}`, { withCredentials: true, responseType: 'text' as 'json' });
  }
}

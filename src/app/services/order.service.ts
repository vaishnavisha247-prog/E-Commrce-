import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { OrderRequest, OrderResponse, ProductResponse } from '../interface/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  constructor() { }


  private http = inject(HttpClient);
  private BASE = 'http://localhost:8181/api/orders';
 
  placeOrder(req: OrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${this.BASE}/checkout`, req, { withCredentials: true });
  }
 
  getMyOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.BASE}/my`, { withCredentials: true });
  }
 
  getOrderById(id: number): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(`${this.BASE}/${id}`, { withCredentials: true });
  }
 
  getAllOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(this.BASE, { withCredentials: true });
  }

  
 
  cancelOrder(id: number): Observable<OrderResponse> {
    return this.http.patch<OrderResponse>(`${this.BASE}/${id}/cancel`, {}, { withCredentials: true });
  }

 getSoldProductsBySeller():Observable<ProductResponse[]>{
  return this.http.get<ProductResponse[]>(`${this.BASE}/seller/sold-products`,{withCredentials:true})
 }


 multiVendorCheckout(req: OrderRequest): Observable<OrderResponse>{
  return this.http.post<OrderResponse>(`${this.BASE}/multi-vendor-checkout`, req , { withCredentials: true }
  )
 }

}

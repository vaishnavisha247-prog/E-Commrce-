import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductResponse, SellerSalesReport } from '../interface/model';

@Injectable({
  providedIn: 'root'
})
export class SellerService {

  constructor() { }

  private http = inject(HttpClient);
  private BASE = 'http://localhost:8181/api/seller-sales';

  getProductsSaleBySeller(sellerId: string): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>(`${this.BASE}/products/${sellerId}`, { withCredentials: true });
  }

  getMySoldProducts(): Observable<ProductResponse[]> {
    return this.http.get<ProductResponse[]>(`${this.BASE}/products/my`, { withCredentials: true });
  }

  getTotalSalesBySeller(sellerId: string): Observable<number> {
    return this.http.get<number>(`${this.BASE}/total/${sellerId}`, { withCredentials: true });
  }

  getMyTotalSales(): Observable<number> {
    return this.http.get<number>(`${this.BASE}/total/my`, { withCredentials: true });
  }

  getTotalQuantitySoldBySeller(sellerId: string): Observable<number> {
    return this.http.get<number>(`${this.BASE}/quantity/${sellerId}`, { withCredentials: true });
  }

  getMyTotalQuantitySold(): Observable<number> {
    return this.http.get<number>(`${this.BASE}/quantity/my`, { withCredentials: true });
  }

  getSalesReportBySeller(sellerId: string): Observable<SellerSalesReport> {
    return this.http.get<SellerSalesReport>(`${this.BASE}/report/${sellerId}`, { withCredentials: true });
  }

  getMySalesReport(): Observable<SellerSalesReport> {
    return this.http.get<SellerSalesReport>(`${this.BASE}/report/my`, { withCredentials: true });
  }

}

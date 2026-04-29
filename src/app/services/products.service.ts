import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ProductResponse } from '../interface/model';
import { Observable, forkJoin, map, of, switchMap, catchError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  private http = inject(HttpClient);
  private BASE = 'http://localhost:8181/api/products';

  constructor() { }

  getAll(): Observable<ProductResponse[]>{
    return this.http.get<ProductResponse[]>(`${this.BASE}/getAll`,{withCredentials:true});
  }

  

  getById(id:number): Observable<ProductResponse>{
    return this.http.get<ProductResponse>(`${this.BASE}/${id}`, {withCredentials:true});
  }

  search(keyword:string): Observable<ProductResponse[]>{
    const params = new HttpParams().set('keyword',keyword);
    return this.http.get<ProductResponse[]>(`${this.BASE}/search`, {params, withCredentials:true}); 
  }

  getMyProducts(): Observable<ProductResponse[]>{
    return this.http.get<ProductResponse[]>(`${this,this.BASE}/my-products`,{withCredentials:true})
  }
  
  createWithImage(formData:FormData): Observable<ProductResponse>{
    return this.http.post<ProductResponse>(`${this.BASE}/with-images`, formData, {withCredentials:true});
  }

  updateWithImage(id:number, formdata:FormData, deleteIds?:number[]): Observable<ProductResponse>{
    let parms = new HttpParams();
    if(deleteIds && deleteIds.length){
      deleteIds.forEach(d=> parms = parms.append('deleteImageIds',d));
    }
    return this.http.put<ProductResponse>(`${this.BASE}/${id}/with-images`, formdata, {params:parms, withCredentials:true})
    }
  

  delete(id:number):Observable<string>{
    return this.http.delete<string>(`${this.BASE}/delete/${id}`, {withCredentials:true, responseType:'text' as 'json'});
  }

  deleteProductsBySeller(seller: { userId?: string; id?: string; name?: string }): Observable<{ total: number; failed: number }> {
    const sellerId = String(seller.userId ?? seller.id ?? '').trim();
    const sellerName = String(seller.name ?? '').trim().toLowerCase();

    return this.getAll().pipe(
      map((products) =>
        products.filter((p) => {
          const productSellerId = String((p as ProductResponse & { sellerId?: string; userId?: string }).sellerId ?? (p as ProductResponse & { sellerId?: string; userId?: string }).userId ?? '').trim();
          if (sellerId && productSellerId) {
            return productSellerId === sellerId;
          }
          if (!sellerName) {
            return false;
          }
          return String(p.sellerName ?? '').trim().toLowerCase() === sellerName;
        })
      ),
      map((products) => Array.from(new Set(products.map((p) => p.prodId)))),
      switchMap((productIds) => {
        if (!productIds.length) {
          return of({ total: 0, failed: 0 });
        }

        return forkJoin(
          productIds.map((productId) =>
            this.delete(productId).pipe(
              map(() => true),
              catchError(() => of(false))
            )
          )
        ).pipe(
          map((results) => ({
            total: productIds.length,
            failed: results.filter((ok) => !ok).length
          }))
        );
      })
    );
  }
  getByCategory(category:string): Observable<ProductResponse[]>{
    return this.http.get<ProductResponse[]>(`${this.BASE}/category/${category}`,{withCredentials:true})
}
}


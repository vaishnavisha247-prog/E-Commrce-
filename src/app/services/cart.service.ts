import { inject, Injectable } from '@angular/core';
import { CartItemResponse, CartResponse, ProductResponse } from '../interface/model';
import { forkJoin, map, Observable, of } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private BASE = 'http://localhost:8181/api/cart';
  private readonly GUEST_CART_KEY = 'guestCart';

  constructor() {}

  private emptyGuestCart(): CartResponse {
    return {
      cartId: 0,
      items: [],
      grandTotal: 0,
    };
  }

  private recalculate(cart: CartResponse): CartResponse {
    const items = cart.items
      .filter((item) => !!item.product)
      .map((item) => {
        const quantity = Math.max(1, Number(item.quantity) || 1);
        const price = Number(item.product?.price) || 0;

        return {
          ...item,
          id: item.product.prodId,
          quantity,
          itemTotal: quantity * price,
        } as CartItemResponse;
      });

    const grandTotal = items.reduce((sum, item) => sum + item.itemTotal, 0);
    return { cartId: 0, items, grandTotal };
  }

  private readGuestCart(): CartResponse {
    const raw = localStorage.getItem(this.GUEST_CART_KEY);
    if (!raw) return this.emptyGuestCart();

    try {
      const parsed = JSON.parse(raw) as CartResponse;
      return this.recalculate({
        cartId: 0,
        items: Array.isArray(parsed.items) ? parsed.items : [],
        grandTotal: 0,
      });
    } catch {
      localStorage.removeItem(this.GUEST_CART_KEY);
      return this.emptyGuestCart();
    }
  }

  private saveGuestCart(cart: CartResponse): CartResponse {
    const normalized = this.recalculate(cart);
    localStorage.setItem(this.GUEST_CART_KEY, JSON.stringify(normalized));
    return normalized;
  }

  hasGuestItems(): boolean {
    return this.readGuestCart().items.length > 0;
  }

  syncGuestCartToServer(): Observable<void> {
    if (!this.auth.isLoggedIn()) {
      return of(void 0);
    }

    const guestCart = this.readGuestCart();
    if (!guestCart.items.length) {
      return of(void 0);
    }

    const requests = guestCart.items.map((item) => {
      const params = new HttpParams()
        .set('productId', item.product.prodId)
        .set('quantity', item.quantity);

      return this.http.post<CartResponse>(`${this.BASE}/add`, null, {
        params,
        withCredentials: true,
      });
    });

    return forkJoin(requests).pipe(
      map(() => {
        localStorage.removeItem(this.GUEST_CART_KEY);
      }),
    );
  }

  getCart(): Observable<CartResponse> {
    if (this.auth.isLoggedIn()) {
      return this.http.get<CartResponse>(this.BASE, { withCredentials: true });
    }

    return of(this.readGuestCart());
  }

  addItem(
    productId: number,
    quantity: number,
    product?: ProductResponse,
  ): Observable<CartResponse> {
    if (this.auth.isLoggedIn()) {
      const params = new HttpParams()
        .set('productId', productId)
        .set('quantity', quantity);

      return this.http.post<CartResponse>(`${this.BASE}/add`, null, {
        params,
        withCredentials: true,
      });
    }

    if (!product) {
      return of(this.readGuestCart());
    }

    const cart = this.readGuestCart();
    const addQty = Math.max(1, Number(quantity) || 1);
    const existing = cart.items.find((item) => item.product.prodId === productId);

    if (existing) {
      existing.quantity += addQty;
    } else {
      cart.items.push({
        id: product.prodId,
        quantity: addQty,
        itemTotal: product.price * addQty,
        product,
      });
    }

    return of(this.saveGuestCart(cart));
  }

  updateItem(itemId: number, quantity: number): Observable<CartResponse> {
    if (this.auth.isLoggedIn()) {
      const params = new HttpParams().set('quantity', quantity);
      return this.http.put<CartResponse>(`${this.BASE}/items/${itemId}`, null, {
        params,
        withCredentials: true,
      });
    }

    const cart = this.readGuestCart();

    if (quantity <= 0) {
      cart.items = cart.items.filter((item) => item.id !== itemId);
      return of(this.saveGuestCart(cart));
    }

    cart.items = cart.items.map((item) => {
      if (item.id !== itemId) return item;
      return { ...item, quantity };
    });

    return of(this.saveGuestCart(cart));
  }

  removeItem(itemId: number): Observable<CartResponse> {
    if (this.auth.isLoggedIn()) {
      return this.http.delete<CartResponse>(`${this.BASE}/items/${itemId}`, {
        withCredentials: true,
      });
    }

    const cart = this.readGuestCart();
    cart.items = cart.items.filter((item) => item.id !== itemId);
    return of(this.saveGuestCart(cart));
  }

  clearCart(): Observable<string> {
    if (this.auth.isLoggedIn()) {
      return this.http.delete<string>(`${this.BASE}/clear`, {
        withCredentials: true,
        responseType: 'text' as 'json',
      });
    }

    localStorage.removeItem(this.GUEST_CART_KEY);
    return of('Cart cleared');
  }
}

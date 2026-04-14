import { Component, inject, OnInit, signal } from '@angular/core';
import { CartResponse } from '../../interface/model';
import { CartService } from '../../services/cart.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {


  private cartService = inject(CartService);
  cart = signal<CartResponse | null>(null);
  loading = signal(true);
 
  ngOnInit() { this.loadCart(); }
 
  loadCart() {
    this.loading.set(true);
    this.cartService.getCart().subscribe({
      next: (c) => { this.cart.set(c); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
 
  updateQty(itemId: number, qty: number) {
    this.cartService.updateItem(itemId, qty).subscribe(c => this.cart.set(c));
  }
 
  removeItem(itemId: number) {
    this.cartService.removeItem(itemId).subscribe(c => this.cart.set(c));
  }
 
  clearCart() {
    this.cartService.clearCart().subscribe(() => this.loadCart());
  }

}

import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductsService } from '../../services/products.service';
import { CartService } from '../../services/cart.service';
import { ProductResponse } from '../../interface/model';

@Component({
  selector: 'app-customer',
  imports: [CommonModule,RouterLink,FormsModule],
  templateUrl: './customer.component.html',
  styleUrl: './customer.component.css'
})
export class CustomerComponent implements OnInit {

  private productService = inject(ProductsService);
  private cartService = inject(CartService);
 

  products = signal<ProductResponse[]>([]);
  loading = signal(true);
  keyword = '';
  toast = signal('');

  ngOnInit(): void {
    this.loadProduct();
  }

  loadProduct(){
    this.loading.set(true);
    this.productService.getAll().subscribe({
      next: (p) =>{
        this.products.set(p);
        this.loading.set(false);
      },
      error: (err) =>{
        this.loading.set(false);
      }

    })
  }

  search(){
    if(!this.keyword.trim()){this.loadProduct(); return}
    this.loading.set(true);
    this.productService.search(this.keyword).subscribe({
      next: (p) =>{
        this.products.set(p);
        this.loading.set(false);
      },
      error: (err) =>{
        this.loading.set(false);
      }
    })
  }

  clearSearch() { this.keyword = ''; this.loadProduct(); }
 
  addToCart(p: ProductResponse) {
    this.cartService.addItem(p.prodId, 1, p).subscribe({
      next: () => this.showToast('Added to cart!'),
      error: () => this.showToast('Failed to add to cart')
    });
  }
 
  showToast(msg: string) {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 2500);
  }


}

import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductResponse } from '../../interface/model';
import { CartService } from '../../services/cart.service';
import { ProductsService } from '../../services/products.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule , RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css'
})
export class ProductDetailComponent implements OnInit {



  private route = inject(ActivatedRoute);
  private productService = inject(ProductsService);
  private cartService = inject(CartService);
  
 
  product = signal<ProductResponse | null>(null);
  activeImg = signal<string>('');
  loading = signal(true);
  qty = signal(1);
  toast = signal('');
 
  ngOnInit() {

    
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getById(id).subscribe({
      next: (p) => {
        this.product.set(p);
        if (p.images?.length) this.activeImg.set(p.images[0]);
        this.loading.set(false);

      },
      error: () => this.loading.set(false)
    });
  }
 
  incQty() { if (this.qty() < (this.product()?.quantity ?? 99)) this.qty.update(q => q + 1); }
  decQty() { if (this.qty() > 1) this.qty.update(q => q - 1); }
 
 /*addToCart() {
    const p = this.product();
    if (!p) return;
    this.cartService.addItem(p.prodId, this.qty()).subscribe({
      next: () => { this.toast.set('Added to cart!'); setTimeout(() => this.toast.set(''), 2500); },
      error: () => { this.toast.set('Failed to add'); setTimeout(() => this.toast.set(''), 2500); }
    });
  }*/


    addToCart() {
  const p = this.product();
  if (!p) return;
  this.cartService.addItem(p.prodId, this.qty(), p).subscribe({
    next: () => { this.toast.set('Added to cart!'); setTimeout(() => this.toast.set(''), 2500); },
    error: () => { this.toast.set('Failed to add'); setTimeout(() => this.toast.set(''), 2500); }
  });
}
}


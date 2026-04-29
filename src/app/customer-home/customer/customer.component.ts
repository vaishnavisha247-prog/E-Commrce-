import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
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
  private route = inject(ActivatedRoute);
 

  products = signal<ProductResponse[]>([]);
  loading = signal(true);
  keyword = '';
  toast = signal('');
  
  //wishlist = signal<any[]>([]);
    wishlist: any[] = [];

  ngOnInit(): void {
      const stored = localStorage.getItem('wishlist');
    this.wishlist = stored ? JSON.parse(stored) : [];

    this.loadProduct();
    this.route.queryParamMap.subscribe((params) => {
      this.keyword = params.get('q') ?? '';
      this.search();
    });
  }



  loadProduct() {
  this.loading.set(true);

  const wishlistIds = this.getWishlistIds();

  this.productService.getAll().subscribe({
    next: (p) => {

      const updated = p.map(prod => ({
        ...prod,
        isWishlisted: wishlistIds.has(prod.prodId)
      }));

      this.products.set(updated);
      this.loading.set(false);
    },
    error: () => {
      this.loading.set(false);
    }
  });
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


  getWishlistIds(): Set<number> {
  const stored = localStorage.getItem('wishlist');
  const list = stored ? JSON.parse(stored) : [];
  return new Set(list.map((x: any) => x.prodId));
}


toggleWishlist(p: any) {

  let wishlist = localStorage.getItem('wishlist');
  let list = wishlist ? JSON.parse(wishlist) : [];

  const exists = list.find((x: any) => x.prodId === p.prodId);

  if (exists) {
    list = list.filter((x: any) => x.prodId !== p.prodId);
  } else {
    list.push(p);
  }

  localStorage.setItem('wishlist', JSON.stringify(list));

   
  const wishlistIds = new Set(list.map((x: any) => x.prodId));

  this.products.set(
    this.products().map(prod => ({
      ...prod,
      isWishlisted: wishlistIds.has(prod.prodId)
    }))
  );
}
filterByCategory(category: String){
  this.loading.set(true);
  this.productService.getByCategory(category as string).subscribe({
    next:(res) =>{
      this.products.set(res);
      this.loading.set(false);
    } ,
  error:()=>{
    this.loading.set(false);
  } });
}


}

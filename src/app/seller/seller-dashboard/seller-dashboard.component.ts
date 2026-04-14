import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ProductsService } from '../../services/products.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-seller-dashboard',
  imports: [CommonModule],
  templateUrl: './seller-dashboard.component.html',
  styleUrl: './seller-dashboard.component.css'
})
export class SellerDashboardComponent implements OnInit {
   auth = inject(AuthService);
  private productService = inject(ProductsService);
  private router = inject(Router);
 
  products = signal<any[]>([]);
  loading = signal(true);
 
  totalProducts = computed(() => this.products().length);
  inStockCount = computed(() => this.products().filter((p: any) => p.quantity > 0).length);
  outOfStockCount = computed(() => this.products().filter((p: any) => p.quantity === 0).length);
  avgPrice = computed(() => {
    const list = this.products();
    if (!list.length) return 0;
    const sum = list.reduce((acc: number, p: any) => acc + (p.price ?? 0), 0);
    return Math.round(sum / list.length);
  });
  recentProducts = computed(() => this.products().slice(0, 5));
 
  ngOnInit() {
    this.productService.getMyProducts().subscribe({
      next: (p) => { this.products.set(p); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
 
  go(path: string) {
    this.router.navigate([path]);
  }
    



  }










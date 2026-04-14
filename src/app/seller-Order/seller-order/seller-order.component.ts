import { Component, inject, OnInit, signal } from '@angular/core';
import { ProductResponse, SellerSalesReport } from '../../interface/model';
import { CommonModule } from '@angular/common';
import { SellerService } from '../../services/seller.service';

@Component({
  selector: 'app-seller-order',
  imports: [CommonModule],
  templateUrl: './seller-order.component.html',
  styleUrl: './seller-order.component.css'
})
export class SellerOrderComponent implements OnInit {
  
  private sellerService = inject(SellerService);
  soldProducts: ProductResponse[] = [];
  report: SellerSalesReport | null = null;
  loading = signal(true);

  ngOnInit(): void {
    this.loadSoldProducts();
  }

  loadSoldProducts() {
    this.loading.set(true);
    this.sellerService.getMySalesReport().subscribe({
      next: (res) => {
        this.report = res;
        this.soldProducts = res?.soldProducts ?? [];
        this.loading.set(false);
        console.log('Sold product:', this.soldProducts);
      },
      error: (err) => {
        this.loading.set(false);
        console.error('Error:', err);
      }
    });
  }
}



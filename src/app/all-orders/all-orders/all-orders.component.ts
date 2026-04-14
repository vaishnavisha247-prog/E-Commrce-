import { Component, inject, OnInit, signal } from '@angular/core';
import { OrderResponse } from '../../interface/model';
import { OrderService } from '../../services/order.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-all-orders',
  imports: [CommonModule, FormsModule],
  templateUrl: './all-orders.component.html',
  styleUrl: './all-orders.component.css'
})
export class AllOrdersComponent implements OnInit {


  private orderService = inject(OrderService);
  allOrders = signal<OrderResponse[]>([]);
  filtered = signal<OrderResponse[]>([]);
  loading = signal(true);
  activeStatus = signal('ALL');
  statuses = ['ALL', 'PLACED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
 
  ngOnInit() {
    this.orderService.getAllOrders().subscribe({
      next: (o) => { this.allOrders.set(o); this.filtered.set(o); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
 
  filterOrders() {
    const s = this.activeStatus();
    this.filtered.set(s === 'ALL' ? this.allOrders() : this.allOrders().filter(o => o.status === s));
  }

}

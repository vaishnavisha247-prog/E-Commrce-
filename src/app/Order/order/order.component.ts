import { Component, inject, OnInit, signal } from '@angular/core';
import { OrderResponse } from '../../interface/model';
import { OrderService } from '../../services/order.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-order',
  imports: [CommonModule],
  templateUrl: './order.component.html',
  styleUrl: './order.component.css'
})
export class OrderComponent implements OnInit{



   private orderService = inject(OrderService);
  orders = signal<OrderResponse[]>([]);
  loading = signal(true);
 
  ngOnInit() {
    this.orderService.getMyOrders().subscribe({
      next: (o) => { this.orders.set(o); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
 
  cancelOrder(id: number) {
    this.orderService.cancelOrder(id).subscribe(updated => {
      this.orders.update(list => list.map(o => o.orderId === id ? updated : o));
    });
  }
}

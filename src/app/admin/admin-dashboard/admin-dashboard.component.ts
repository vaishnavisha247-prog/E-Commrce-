import { Component, inject, OnInit, signal } from '@angular/core';
import { UserService } from '../../services/user.service';
import { OrderService } from '../../services/order.service';
import { ProductsService } from '../../services/products.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule , RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit{
  private userService = inject(UserService);
  private orderService = inject(OrderService);
  private productService = inject(ProductsService);
 
  users = signal<any[]>([]);
  orders = signal<any[]>([]);
  products = signal<any[]>([]);
 
  totalUsers = () => this.users().filter(u => u.role === 'CUSTOMER').length;
  totalSellers = () => this.users().filter(u => u.role === 'SELLER').length;
  totalOrders = () => this.orders().length;
  totalProducts = () => this.products().length;


 
  ngOnInit() {
    this.userService.getAllUsers().subscribe(u => this.users.set(u));
    this.orderService.getAllOrders().subscribe(o => this.orders.set(o));
    this.productService.getAll().subscribe(p => this.products.set(p));

  }

}

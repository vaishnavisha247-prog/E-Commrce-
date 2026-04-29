import { Routes } from '@angular/router';
import { roleGuard } from './authgaurd/roleGuard';

export const routes: Routes = [
  { path: '', redirectTo: '/customer', pathMatch: 'full' },

  // Customer Routes

  {
        path: 'login',
        loadComponent: () =>
          import('./login/login/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./register/register/register.component').then(
            (m) => m.RegisterComponent,
          ),
      },
  {
    path: 'customer',
    children: [
      
      {
        path: '',
        loadComponent: () =>
          import('./customer-home/customer/customer.component').then(
            (m) => m.CustomerComponent,
          ),
      },
      {
        path: 'product/:id',
        loadComponent: () =>
          import('./product-detail/product-detail/product-detail.component').then(
            (m) => m.ProductDetailComponent,
          ),
      },
      {
        path: 'cart',
        loadComponent: () =>
          import('./cart/cart/cart.component').then((m) => m.CartComponent),
      },
      {
        path: 'wishlist',
        loadComponent: () =>
          import('./wishlist/wishlist.component').then((m) => m.WishlistComponent), 
      },
      {
        path: 'checkout',
        canActivate: [roleGuard],
        data: { roles: ['CUSTOMER'] },
        loadComponent: () =>
          import('./checkout/checkout/checkout.component').then(
            (m) => m.CheckoutComponent,
          ),
      },
      {
        path: 'address',
        canActivate: [roleGuard],
        data: { roles: ['CUSTOMER'] },
        loadComponent: () =>
          import('./address/address/address.component').then(
            (m) => m.AddressComponent,
          ),
      },
      {
        path: 'orders',
        canActivate: [roleGuard],
        data: { roles: ['CUSTOMER'] },
        loadComponent: () =>
          import('./Order/order/order.component').then((m) => m.OrderComponent),
      },
    ],
  },

  // Seller Routes
  {
    path: 'seller',
    canActivate: [roleGuard],
    data: { roles: ['SELLER'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./seller/seller-dashboard/seller-dashboard.component').then(
            (m) => m.SellerDashboardComponent,
          ),
      },
      {
        path: 'add-product',
        loadComponent: () =>
          import('./add-product/add-products/add-products.component').then(
            (m) => m.AddProductsComponent,
          ),
      },
      {
        path: 'manage-products',
        loadComponent: () =>
          import('./manage-product/manage-product-list/manage-product-list.component').then(
            (m) => m.ManageProductListComponent,
          ),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./seller-Order/seller-order/seller-order.component').then(
            (m) => m.SellerOrderComponent,
          ),
      },
      {
        path: 'seller-address',
        loadComponent:() =>
          import('./SellerAddress/seller-address/seller-address.component').then(
            (m) => m.SellerAddressComponent,
          ),
      }
    ],
  },

  // Admin Routes
  {
    path: 'admin',
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./admin/admin-dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./manage-users/manage-users/manage-users.component').then(
            (m) => m.ManageUsersComponent,
          ),
      },
      {
        path: 'sellers',
        loadComponent: () =>
          import('./manage-seller/manage-seller/manage-seller.component').then(
            (m) => m.ManageSellerComponent,
          ),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./all-orders/all-orders/all-orders.component').then(
            (m) => m.AllOrdersComponent,
          ),
      },
    ],
  },

  { path: '**', redirectTo: '/customer' },
];

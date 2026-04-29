import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Role } from '../../interface/model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  keyword = '';

  isLoggedIn = computed(() => this.auth.isLoggedIn()); 
  isChecking = computed(() => !this.auth.isInitialized());
  /*isCustomer =  computed(() => {
    if(!this.auth.isInitialized()) return false; // or null, depending on how you want to handle the loading state
    return !this.isLoggedIn() || this.auth.role() === 'CUSTOMER';
  });*/

  isCustomer = computed(() => {
    if (!this.auth.isInitialized()) return false;
    return !this.auth.isLoggedIn() || this.auth.role() === ('CUSTOMER' as Role);
  });
  isSeller = computed(() => this.auth.role() === 'SELLER' as Role);
  isAdmin = computed(() => this.auth.role() === 'ADMIN' as Role);

   dashboardLink = computed(() => {
    switch (this.auth.role()) {
      case 'ADMIN': return '/admin';
      case 'SELLER': return '/seller';
      default: return '/customer';
    }
  });

  constructor() {
    this.syncKeywordFromUrl();

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.syncKeywordFromUrl());
  }
 
  logout() {
    this.auth.logout().subscribe();
  }

  goToLogin(){
    this.router.navigate(['/login']);
  }

  goToRegister(){
    this.router.navigate(['/register']);
  }

  onSearch() {
    const q = this.keyword.trim();
    this.router.navigate(['/customer'], { queryParams: q ? { q } : {} });
  }

  private syncKeywordFromUrl() {
    const tree = this.router.parseUrl(this.router.url);
    const q = String(tree.queryParams?.['q'] ?? '');
    this.keyword = q;
  }

}

import { Component, computed, inject, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { NavbarComponent } from './navbar/navbar/navbar.component';
import { FooterComponent } from './footer/footer/footer.component';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login/login/login.component';
import { RegisterComponent } from './register/register/register.component';
import { startWith } from 'rxjs/internal/operators/startWith';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet , NavbarComponent , FooterComponent , CommonModule ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {




  title = 'e-commerce';
 
  private router = inject(Router);
  auth = inject(AuthService);
 
  // Track current URL reactively using toSignal
  private currentUrl = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(e => (e as NavigationEnd).urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );
 
  // Hide navbar/footer on login and register pages
  showNav = computed(() => {
    const url = this.currentUrl();
    return !url.includes('/login') && !url.includes('/register');
  });
}


 /* title = 'e-commerce';

  private router = inject(Router);
  auth = inject(AuthService);


  constructor() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('currentUser');*/

  /*if (token && user) {
    this._user.set(JSON.parse(user));
    this._isLoggedIn.set(true);
  }*/


 /* private currentUrl = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(e => (e as NavigationEnd).urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  showNav = computed(() => {
    const url = this.currentUrl();
    return !url.includes('/login') && !url.includes('/register');
  });*/

  






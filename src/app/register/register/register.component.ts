import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RegisterRequest } from '../../index.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, RouterLink,FormsModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  private auth   = inject(AuthService);
  private router = inject(Router);

  form: RegisterRequest ={name:'',email:'',password:'',phonNum:'',role:'CUSTOMER'};

loading = signal(false);
error = signal('');
success=signal('');


showPassword = signal(false);

togglePassword() {
  this.showPassword.update(v => !v);
}


register() {

  
  if (!this.form.name || this.form.name.length < 3) {
    this.error.set('Name must be at least 3 characters');
    return;
  }


  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(this.form.email)) {
    this.error.set('Invalid email format');
    return;
  }

 
  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(this.form.phonNum)) {
    this.error.set('Phone must be 10 digits');
    return;
  }

 
  

  this.loading.set(true);
  this.error.set('');

  this.auth.register(this.form).subscribe({
    next: () => {
      this.loading.set(false);
      this.success.set('Account Created Successfully');
      setTimeout(() => this.router.navigate(['/login']), 1500);
    },
    error: (err) => {
      this.loading.set(false);
      this.error.set(err?.error?.message || 'Registration failed!');
    }
  });
  

}
}

/* /*private auth   = inject(AuthService);
  private router = inject(Router);
  private fb     = inject(FormBuilder);

  loading      = signal(false);
  error        = signal('');
  success      = signal('');
  showPassword = signal(false);

  registerForm: FormGroup = this.fb.group({
    name:     ['', [Validators.required, Validators.minLength(3)]],
    email:    ['', [Validators.required, Validators.email]],
    phonNum:  ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    password: ['', [Validators.required ]],
    role:     ['CUSTOMER', Validators.required]
  });

  get name()     { return this.registerForm.get('name')!; }
  get email()    { return this.registerForm.get('email')!; }
  get phonNum()  { return this.registerForm.get('phonNum')!; }
  get password() { return this.registerForm.get('password')!; }
  get role()     { return this.registerForm.get('role')!; }

  togglePassword() {
    this.showPassword.update(v => !v);
  }

  register() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const payload: RegisterRequest = this.registerForm.value;

    this.auth.register(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set('Account created successfully! Redirecting...');
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Registration failed!');
      }
    });
  }
  }*/

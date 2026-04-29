import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProductsService } from '../../services/products.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-add-products',
  imports: [CommonModule, FormsModule],
  templateUrl: './add-products.component.html',
  styleUrl: './add-products.component.css'
})
export class AddProductsComponent  {
  router = inject(Router);
  private productService = inject(ProductsService);
 
  form = { prodName: '', description: '', price: 0, quantity: 0 ,category: ''};
  files: File[] = [];
  previews = signal<string[]>([]);
  saving = signal(false);
  error = signal('');
  success = signal('');
  categories = ['electronices','fashion','beauty','home','sports','groceries' ,'shoes','kurti','luggage']
 
  onFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;
    const newFiles = Array.from(input.files);
    const combined = [...this.files, ...newFiles].slice(0, 4);
    this.files = combined;
    this.previews.set(combined.map(f => URL.createObjectURL(f)));
  }
 
  removeFile(i: number, event: Event) {
    event.stopPropagation();
    this.files.splice(i, 1);
    this.previews.set(this.files.map(f => URL.createObjectURL(f)));
  }
 
  submit() {
    this.saving.set(true);
    this.error.set('');
    const fd = new FormData();
    fd.append('product', new Blob([JSON.stringify(this.form)], { type: 'application/json' }));
    this.files.forEach(f => fd.append('files', f));
 
    this.productService.createWithImage(fd).subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set('Product created successfully!');
        setTimeout(() => this.router.navigate(['/seller/manage-products']), 1500);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Failed to create product');
      }
    });
  }

}

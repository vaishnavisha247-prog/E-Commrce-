import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../services/products.service';
import { ProductResponse } from '../../interface/model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-manage-product-list',
  imports: [CommonModule , FormsModule , RouterLink],
  templateUrl: './manage-product-list.component.html',
  styleUrl: './manage-product-list.component.css'
})
export class ManageProductListComponent implements OnInit {
 

  private productService =  inject(ProductsService);

  products =  signal<ProductResponse[]>([]);
  loading =  signal(true);
  editingProduct =  signal<ProductResponse | null>(null)
  editForm = {prodName: '', description: '', price: 0, quantity: 0};
  editFiles: File[] =[];
  editSaving =  signal(false);
  editError =  signal('');

   ngOnInit(): void {
    this.getAllProducts();
  }

  getAllProducts() {
    this.loading.set(true);
    this.productService.getMyProducts().subscribe({
      next: (products) => { this.products.set(products); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }


  openEdit(p: ProductResponse){
    this.editingProduct.set(p);
    this.editForm ={prodName: p.prodName, description: p.description, price: p.price, quantity: p.quantity};
    this.editFiles = [];
    this.editError.set('');
    }

    closeEdit(){
      this.editingProduct.set(null);
    }


    onEditFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) this.editFiles = Array.from(input.files);
  }


  saveEdit() {
    const p = this.editingProduct();
    if (!p) return;
    this.editSaving.set(true);
    const fd = new FormData();
    fd.append('product', new Blob([JSON.stringify(this.editForm)], { type: 'application/json' }));
    this.editFiles.forEach(f => fd.append('files', f));
    this.productService.updateWithImage(p.prodId, fd).subscribe({
      next: (updated) => {
        this.products.update(list => list.map(pr => pr.prodId === updated.prodId ? updated : pr));
        this.editSaving.set(false);
        this.closeEdit();
      },
      error: (err) => {
        this.editSaving.set(false);
        this.editError.set(err?.error?.message || 'Failed to update product');
      }
    });
  }
 
  deleteProduct(id: number) {
    if (!confirm('Delete this product?')) return;
    this.productService.delete(id).subscribe(() => {
      this.products.update(list => list.filter(p => p.prodId !== id));
    });
    
    
  }
  
}
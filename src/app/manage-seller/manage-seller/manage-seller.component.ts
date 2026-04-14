import { Component, inject, OnInit, signal } from '@angular/core';
import { UserResponse } from '../../interface/model';
import { UserService } from '../../services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../services/products.service';
import { catchError, map, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-manage-seller',
  imports: [CommonModule , FormsModule],
  templateUrl: './manage-seller.component.html',
  styleUrl: './manage-seller.component.css'
})
export class ManageSellerComponent implements OnInit {


   private userService = inject(UserService);
  private productService = inject(ProductsService);
  allSellers = signal<UserResponse[]>([]);
  filtered = signal<UserResponse[]>([]);
  loading = signal(true);
  search = '';
 
  ngOnInit() {
    this.userService.getAllUsers().subscribe({
      next: (u) => {
        const sellers = u.filter(us => us.role === 'SELLER');
        this.allSellers.set(sellers);
        this.filtered.set(sellers);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }


   filterSellers() {
    const s = this.search.toLowerCase();
    this.filtered.set(this.allSellers().filter(u =>
      !s || u.name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s)
    ));
  }
 
  deleteSeller(id: string | undefined) {
    if (!id) {
      alert('Unable to delete seller: missing user id.');
      return;
    }

    const seller = this.allSellers().find((u) => (u.userId ?? u.id) === id);
    if (!confirm('Delete this seller?')) return;

    this.productService
      .deleteProductsBySeller(seller ?? { userId: id, id, name: '' })
      .pipe(
        catchError((err) => {
          console.error('Failed to delete seller products', { sellerId: id, err });
          return of({ total: 0, failed: 0 });
        }),
        switchMap((cleanup) => this.userService.deleteUser(id).pipe(map(() => cleanup)))
      )
      .subscribe({
        next: (cleanup) => {
          this.allSellers.update((list) => list.filter((u) => u.userId !== id && u.id !== id));
          this.filterSellers();

          if (cleanup.total > 0 && cleanup.failed > 0) {
            alert(`Seller deleted, but ${cleanup.failed} product(s) could not be deleted.`);
          }
        },
        error: (err) => {
          const message = err?.error?.message || err?.error || 'Delete seller failed.';
          console.error('Delete seller failed', { id, err });
          alert(message);
        }
      });
  }

 
 /* filterSellers() {
    const s = this.search.toLowerCase();
    this.filtered.set(this.allSellers().filter(u =>
      !s || u.name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s)
    ));
  }
 
  private resolveUserId(rawId: unknown): string | null {
    const id = String(rawId ?? '').trim();
    if (!id || id === 'undefined' || id === 'null') {
      return null;
    }
    return id;
  }

  deleteSeller(id: unknown) {
    const resolvedId = this.resolveUserId(id);
    if (!resolvedId) {
      alert('Unable to delete seller: missing user id from API response.');
      return;
    }

    if (!confirm('Delete this seller?')) return;
    this.userService.deleteUser(resolvedId).subscribe({
      next: () => {
        this.allSellers.update(list => list.filter(u => u.userId !== resolvedId && (u as any).id !== resolvedId));
        this.filterSellers();
      },
      error: (err) => {
        const message = err?.error?.message || err?.error || 'Delete seller failed.';
        console.error('Delete seller failed', { id: resolvedId, err });
        alert(message);
      }
    });
  }*/

}

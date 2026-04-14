import { Component, inject, OnInit, signal } from '@angular/core';
import { UserResponse } from '../../interface/model';
import { UserService } from '../../services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../services/products.service';
import { catchError, map, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-manage-users',
  imports: [CommonModule, FormsModule],
  templateUrl: './manage-users.component.html',
  styleUrl: './manage-users.component.css'
})
export class ManageUsersComponent implements OnInit {



  private userService = inject(UserService);
  private productService = inject(ProductsService);
  allUsers = signal<UserResponse[]>([]);
  filtered = signal<UserResponse[]>([]);
  loading = signal(true);
  search = '';
  activeRole = signal('ALL');
  roles = ['ALL', 'CUSTOMER', 'SELLER', 'ADMIN'];
 
  ngOnInit() {
    this.userService.getAllUsers().subscribe({
      next: (u) => { this.allUsers.set(u); this.filtered.set(u); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }



 /* filterUsers() {
    const s = this.search.toLowerCase();
    const r = this.activeRole();
    this.filtered.set(this.allUsers().filter(u =>
      (r === 'ALL' || u.role === r) &&
      (!s || u.name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s))
    ));
  }
 
  deleteUser(id: string) {
    if (!confirm('Delete this user?')) return;
    this.userService.deleteUser(id).subscribe(() => {
      this.allUsers.update(list => list.filter(u => u.userId !== id));
      this.filterUsers();
    });
  }*/

 
  filterUsers() {
    const s = this.search.toLowerCase();
    const r = this.activeRole();
    this.filtered.set(this.allUsers().filter(u =>
      (r === 'ALL' || u.role === r) &&
      (!s || u.name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s))
    ));
  }
 
  private resolveUserId(rawId: unknown): string | null {
    const id = String(rawId ?? '').trim();
    if (!id || id === 'undefined' || id === 'null') {
      return null;
    }
    return id;
  }

  deleteUser(id: unknown) {
    const resolvedId = this.resolveUserId(id);
    if (!resolvedId) {
      alert('Unable to delete user: missing user id from API response.');
      return;
    }

    const targetUser = this.allUsers().find((u) => (u.userId ?? u.id) === resolvedId);
    const cleanup$ = targetUser?.role === 'SELLER'
      ? this.productService.deleteProductsBySeller(targetUser).pipe(
          catchError((err) => {
            console.error('Failed to delete seller products', { sellerId: resolvedId, err });
            return of({ total: 0, failed: 0 });
          })
        )
      : of({ total: 0, failed: 0 });

    if (!confirm('Delete this user?')) return;
    cleanup$
      .pipe(switchMap((cleanup) => this.userService.deleteUser(resolvedId).pipe(map(() => cleanup))))
      .subscribe({
        next: (cleanup) => {
          this.allUsers.update(list => list.filter(u => u.userId !== resolvedId && u.id !== resolvedId));
          this.filterUsers();

          if (cleanup.total > 0 && cleanup.failed > 0) {
            alert(`User deleted, but ${cleanup.failed} product(s) could not be deleted.`);
          }
        },
        error: (err) => {
          const message = err?.error?.message || err?.error || 'Delete user failed.';
          console.error('Delete user failed', { id: resolvedId, err });
          alert(message);
        }
      });
  }

}

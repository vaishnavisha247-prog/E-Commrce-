import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-wishlist',
  imports: [CommonModule , RouterLink],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent implements OnInit {

  wishlist = signal<any[]>([]);

  constructor() { }

  ngOnInit(): void {
    const storedList = localStorage.getItem('wishlist');
    
      this.wishlist.set(storedList ?JSON.parse(storedList):[]);
    
  }
  removeFromWishlist(id: number){
    const updateList = this.wishlist().filter(item => item.prodId !== id);
    this.wishlist.set(updateList);
    localStorage.setItem('wishlist', JSON.stringify(updateList));
  }

}

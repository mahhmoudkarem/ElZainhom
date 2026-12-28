import { Component, inject } from '@angular/core';
import { CartService } from '../../Core/Services/Cart/cart-service';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {

  readonly cart = inject(CartService);

  isMenuOpen = false;
  isProductsOpen = false;

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;

    if (!this.isMenuOpen) {
      this.isProductsOpen = false;
    }
  }

  toggleProducts() {
    this.isProductsOpen = !this.isProductsOpen;
  }

  closeMenu() {
    this.isMenuOpen = false;
    this.isProductsOpen = false;
  }
}
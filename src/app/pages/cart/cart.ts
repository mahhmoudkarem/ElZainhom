import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { CartItem, orderMessage } from '../../Core/Services/Cart/cart-math';
import { CartService } from '../../Core/Services/Cart/cart-service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  templateUrl: './cart.html'
})
export class Cart {
  readonly cart = inject(CartService);

  // What the confirm dialog is about to delete: one line, or null for the whole cart.
  readonly pending = signal<CartItem | null>(null);

  confirmDelete(): void {
    const item = this.pending();
    item ? this.cart.remove(item.key) : this.cart.clear();
  }

  readonly whatsappLink = computed(
    () => `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent(orderMessage(this.cart.items()))}`
  );
}

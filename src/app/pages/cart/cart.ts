import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { orderMessage } from '../../Core/Services/Cart/cart-math';
import { CartService } from '../../Core/Services/Cart/cart-service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  templateUrl: './cart.html'
})
export class Cart {
  readonly cart = inject(CartService);

  readonly whatsappLink = computed(
    () => `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent(orderMessage(this.cart.items()))}`
  );

  clear(): void {
    if (confirm('تفريغ السلة بالكامل؟')) this.cart.clear();
  }
}

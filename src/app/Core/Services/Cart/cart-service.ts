import { Injectable, computed, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { CartItem, clampQuantity, orderMessage, parseCart, putItem, readCustomer } from './cart-math';

const KEY = 'alzainhom_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly list = signal<CartItem[]>(
    typeof localStorage === 'undefined' ? [] : parseCart(localStorage.getItem(KEY))
  );

  readonly items = this.list.asReadonly();
  readonly count = computed(() => this.list().reduce((total, x) => total + x.quantity, 0));

  // The product whose quantity is being typed (the keypad dialog is open).
  readonly picking = signal<Omit<CartItem, 'quantity'> | null>(null);

  readonly whatsappLink = computed(() => {
    const items = this.list();
    // Recomputed on every cart change, and visitors sign in before they can shop.
    const customer = typeof localStorage === 'undefined' ? null : readCustomer(localStorage.getItem('alzainhom_user'));
    return `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent(orderMessage(items, customer))}`;
  });

  put(item: Omit<CartItem, 'quantity'>, quantity: unknown): void {
    this.save(putItem(this.list(), item, quantity));
  }

  setQuantity(key: string, quantity: unknown): void {
    this.save(this.list().map(x => (x.key === key ? { ...x, quantity: clampQuantity(quantity) } : x)));
  }

  remove(key: string): void {
    this.save(this.list().filter(x => x.key !== key));
  }

  clear(): void {
    this.save([]);
  }

  private save(items: CartItem[]): void {
    this.list.set(items);
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // Private mode or full storage: the cart still works until the page closes.
    }
  }
}

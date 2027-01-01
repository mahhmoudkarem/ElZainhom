import { Injectable, computed, signal } from '@angular/core';
import { CartItem, addItem, clampQuantity, parseCart } from './cart-math';

const KEY = 'alzainhom_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly list = signal<CartItem[]>(
    typeof localStorage === 'undefined' ? [] : parseCart(localStorage.getItem(KEY))
  );

  readonly items = this.list.asReadonly();
  readonly count = computed(() => this.list().reduce((total, x) => total + x.quantity, 0));

  // Name and picture of the product just added, for the confirmation toast.
  readonly justAdded = signal<Omit<CartItem, 'quantity'> | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

  add(item: Omit<CartItem, 'quantity'>): void {
    this.save(addItem(this.list(), item));
    this.justAdded.set(item);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.justAdded.set(null), 2500);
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

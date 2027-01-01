import { Component, computed, inject, input } from '@angular/core';
import { CartService } from '../Core/Services/Cart/cart-service';

@Component({
  selector: 'app-add-to-cart',
  // Cards open a details popup on click/Enter; the button must not trigger that.
  host: { class: 'block', '(click)': '$event.stopPropagation()', '(keydown.enter)': '$event.stopPropagation()' },
  template: `
    <button type="button" (click)="pick()" aria-haspopup="dialog"
      [class]="'mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold text-white shadow-md transition active:scale-95 ' + (quantity() ? 'bg-[#1f9d55] hover:bg-[#188046]' : 'bg-[#F20D18] hover:bg-[#d90b15]')">
      <i class="fa-solid" [class.fa-cart-plus]="!quantity()" [class.fa-check]="quantity()" aria-hidden="true"></i>
      <span aria-live="polite">{{ quantity() ? 'في السلة (' + quantity() + ') — تعديل الكمية' : 'أضف إلى السلة' }}</span>
    </button>
  `
})
export class AddToCart {
  private readonly cart = inject(CartService);

  readonly kind = input.required<'chicken' | 'chick' | 'feed' | 'medicine' | 'material'>();
  readonly productId = input.required<number>();
  readonly name = input.required<string>();
  readonly imageUrl = input<string | null | undefined>('');

  private readonly key = computed(() => `${this.kind()}-${this.productId()}`);
  readonly quantity = computed(() => this.cart.items().find(x => x.key === this.key())?.quantity ?? 0);

  pick(): void {
    this.cart.picking.set({ key: this.key(), name: this.name(), imageUrl: this.imageUrl() ?? '' });
  }
}

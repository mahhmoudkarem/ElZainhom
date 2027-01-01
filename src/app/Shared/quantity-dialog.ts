import { Component, ElementRef, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { pressKey } from '../Core/Services/Cart/cart-math';
import { CartService } from '../Core/Services/Cart/cart-service';

// Type the whole quantity once, confirm it, then send the order on WhatsApp.
// A native modal dialog: it sits above product popups and handles Escape and focus by itself.
@Component({
  selector: 'app-quantity-dialog',
  imports: [RouterLink],
  template: `
    <dialog #dialog dir="rtl" aria-labelledby="qty-title" (close)="cart.picking.set(null)"
      (click)="$event.stopPropagation(); $event.target === dialog && dialog.close()" (keydown)="type($event)"
      class="m-auto max-h-[95vh] w-[min(92vw,22rem)] overflow-y-auto rounded-3xl p-0 shadow-2xl backdrop:bg-black/60">
      @if (cart.picking(); as item) {
        <div class="p-5 text-center">
          @if (!confirmed()) {
            <h2 id="qty-title" class="text-lg font-black text-[#0D0D0B]">اكتب الكمية المطلوبة</h2>
            <p class="mt-1 break-words text-sm font-bold text-gray-500">{{ item.name }}</p>

            <output aria-live="polite" class="mt-4 block rounded-2xl border-2 border-[#F20D18] bg-red-50 py-3 text-4xl font-black text-[#0D0D0B]">{{ value() || '0' }}</output>

            <div class="mt-3 grid grid-cols-3 gap-2" dir="ltr">
              @for (key of keys; track key) {
                <button type="button" (click)="press(key)" [class.col-start-2]="key === '0'"
                  [attr.aria-label]="key === '⌫' ? 'مسح آخر رقم' : key"
                  class="h-14 rounded-xl bg-gray-100 text-2xl font-black text-[#0D0D0B] transition hover:bg-gray-200 active:scale-95">{{ key }}</button>
              }
            </div>

            <button type="button" (click)="confirm()" [disabled]="!value()"
              class="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f9d55] py-4 text-lg font-black text-white disabled:opacity-40">
              <i class="fa-solid fa-circle-check text-2xl" aria-hidden="true"></i> تأكيد الكمية
            </button>
            <button type="button" (click)="dialog.close()" class="mt-1 w-full py-3 text-sm font-bold text-gray-500">إلغاء</button>
          } @else {
            <i class="fa-solid fa-circle-check text-5xl text-[#1f9d55]" aria-hidden="true"></i>
            <h2 id="qty-title" class="mt-3 text-xl font-black text-[#0D0D0B]">تم تأكيد الكمية: {{ value() }}</h2>
            <p class="mt-1 break-words text-sm font-bold text-gray-500">{{ item.name }}</p>

            <a [href]="cart.whatsappLink()" target="_blank" rel="noopener noreferrer"
              class="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-[#25D366] py-4 text-lg font-black text-white shadow-lg">
              <i class="fa-brands fa-whatsapp text-2xl" aria-hidden="true"></i> إرسال الطلب على واتساب
            </a>
            <button type="button" (click)="dialog.close()" class="mt-3 w-full rounded-xl border-2 border-[#F20D18] py-3 font-bold text-[#F20D18]">أضف منتجات تانية</button>
            <a routerLink="/cart" (click)="dialog.close()" class="mt-1 block py-3 text-sm font-bold text-gray-500">عرض السلة</a>
          }
        </div>
      }
    </dialog>
  `
})
export class QuantityDialog {
  protected readonly cart = inject(CartService);
  protected readonly keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫'];
  protected readonly value = signal('');
  protected readonly confirmed = signal(false);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const item = this.cart.picking();
      if (!item) return;
      // Start from the quantity already in the cart so it can be corrected.
      const current = untracked(() => this.cart.items().find(x => x.key === item.key)?.quantity);
      this.value.set(current ? String(current) : '');
      this.confirmed.set(false);
      const dialog = this.dialog().nativeElement;
      if (!dialog.open) dialog.showModal();
    });
  }

  protected press(key: string): void {
    this.value.update(value => pressKey(value, key));
  }

  // Physical keyboards (laptops) type into the same pad.
  protected type(event: KeyboardEvent): void {
    event.stopPropagation();
    if (this.confirmed()) return;
    if (/^[0-9]$/.test(event.key)) this.press(event.key);
    else if (event.key === 'Backspace') this.press('⌫');
  }

  protected confirm(): void {
    const item = this.cart.picking();
    if (!item || !this.value()) return;
    this.cart.put(item, this.value());
    this.confirmed.set(true);
  }
}

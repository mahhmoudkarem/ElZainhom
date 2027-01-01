export interface CartItem {
  key: string; // `${kind}-${id}`
  name: string;
  imageUrl: string;
  quantity: number;
}

export const clampQuantity = (value: unknown): number =>
  Math.min(9999, Math.max(1, Math.floor(Number(value)) || 1));

// Sets the whole quantity at once; a new item goes to the end of the list.
export function putItem(items: CartItem[], item: Omit<CartItem, 'quantity'>, quantity: unknown): CartItem[] {
  const line = { ...item, quantity: clampQuantity(quantity) };
  return items.some(x => x.key === item.key)
    ? items.map(x => (x.key === item.key ? line : x))
    : [...items, line];
}

// One keypad press: digits build the number (max 9999, no leading zero), '⌫' deletes the last one.
export const pressKey = (value: string, key: string): string =>
  key === '⌫' ? value.slice(0, -1) : (value + key).replace(/^0+/, '').slice(0, 4);

// localStorage can hold anything, so keep only well-formed rows.
export function parseCart(raw: string | null): CartItem[] {
  try {
    const data = JSON.parse(raw ?? '[]');
    return Array.isArray(data)
      ? data
          .filter(x => typeof x?.key === 'string' && typeof x?.name === 'string')
          .map(x => ({ key: x.key, name: x.name, imageUrl: String(x.imageUrl ?? ''), quantity: clampQuantity(x.quantity) }))
      : [];
  } catch {
    return [];
  }
}

export interface Customer {
  fullName?: string;
  phoneNumber?: string;
}

// The signed-in visitor, so the company can call back to confirm.
export function readCustomer(raw: string | null): Customer | null {
  try {
    const data = JSON.parse(raw ?? 'null');
    return typeof data?.phoneNumber === 'string' ? data : null;
  } catch {
    return null;
  }
}

export function orderMessage(items: CartItem[], customer?: Customer | null): string {
  // U+200F keeps each line right-to-left when a product name starts with a number or Latin letters.
  const lines = items.map((x, i) => `\u200F*${i + 1}) ${x.name}*\n\u200Fالكمية: ${x.quantity}`);
  const contact = customer?.phoneNumber
    ? `\n\n\u200Fالاسم: ${customer.fullName ?? ''}\n\u200Fرقم التليفون: ${customer.phoneNumber}`
    : '';
  return `\u200Fمرحبًا، أريد طلب المنتجات التالية:\n\n${lines.join('\n\n')}\n\n\u200Fعدد الأصناف: ${items.length}${contact}`;
}

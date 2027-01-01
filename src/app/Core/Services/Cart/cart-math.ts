export interface CartItem {
  key: string; // `${kind}-${id}`
  name: string;
  imageUrl: string;
  quantity: number;
}

export const clampQuantity = (value: unknown): number =>
  Math.min(9999, Math.max(1, Math.floor(Number(value)) || 1));

export function addItem(items: CartItem[], item: Omit<CartItem, 'quantity'>): CartItem[] {
  return items.some(x => x.key === item.key)
    ? items.map(x => (x.key === item.key ? { ...x, quantity: clampQuantity(x.quantity + 1) } : x))
    : [...items, { ...item, quantity: 1 }];
}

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

export function orderMessage(items: CartItem[]): string {
  // U+200F keeps each line right-to-left when a product name starts with a number or Latin letters.
  const lines = items.map((x, i) => `\u200F*${i + 1}) ${x.name}*\n\u200Fالكمية: ${x.quantity}`);
  return `\u200Fمرحبًا، أريد طلب المنتجات التالية:\n\n${lines.join('\n\n')}\n\n\u200Fعدد الأصناف: ${items.length}`;
}

export interface Chicks {
  id: number;
  type: string;
  description: string;
  imageUrl: string;
  currentPrice: number;
  offer: boolean;
  offerNote: string | null;
}
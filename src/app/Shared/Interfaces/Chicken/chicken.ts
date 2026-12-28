export interface Chicken {
  id: number;
  type: string;
  description: string;
  imageUrl: string;
  currentPrice: number;
  currentActualPrice?: number | null;
  offer: boolean;
  offerNote: string | null;
}
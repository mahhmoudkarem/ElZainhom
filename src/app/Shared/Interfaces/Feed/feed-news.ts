
export interface FeedNews {
  id: number;
  content: string | null;
  imageUrl: string | null;
  isPublished: boolean;
  createdAt: string;
  publishedAt: string | null;
}

// reviews: id, userId, recipeId, rating (1-5), text, createdAt
export interface Review {
  id?: number;
  userId: number;
  recipeId: number;
  rating: number;
  text: string;
  createdAt: string; // ISO date
}

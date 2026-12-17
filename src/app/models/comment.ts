// comments: id, userId, recipeId, text, createdAt
// (called RecipeComment because "Comment" is already a built-in browser type)
export interface RecipeComment {
  id?: number;
  userId: number;
  recipeId: number;
  text: string;
  createdAt: string; // ISO date
}

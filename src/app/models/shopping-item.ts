// shoppingItems: id, userId, name, category, purchased
export interface ShoppingItem {
  id?: number;
  userId: number;
  name: string;
  category: string; // one of INGREDIENT_CATEGORIES
  purchased: boolean;
}

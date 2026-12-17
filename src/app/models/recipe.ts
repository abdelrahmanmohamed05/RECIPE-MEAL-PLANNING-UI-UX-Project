// recipes: id, title, image, category, cookingTime, ingredients[], steps[]
export interface Recipe {
  id?: number;
  title: string;
  image: string;
  category: string;
  cookingTime: number;
  ingredients: string[];
  steps: string[];
}

export const RECIPE_CATEGORIES: string[] = ['Breakfast', 'Main Dish', 'Salad', 'Soup', 'Dessert'];

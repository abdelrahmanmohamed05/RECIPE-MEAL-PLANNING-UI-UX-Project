// recipes: id, userId, title, image, category, cuisine, cookingTime, nutrition, ingredients[], steps[]
export interface Ingredient {
  name: string; // e.g. "1 cup milk"
  category: string; // one of INGREDIENT_CATEGORIES (used to group the shopping list)
}

// Nutritional facts per serving
export interface Nutrition {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
}

export interface Recipe {
  id?: number;
  userId: number; // the user who posted the recipe
  title: string;
  image: string; // image URL or uploaded photo (data URL)
  category: string;
  cuisine: string;
  cookingTime: number; // minutes
  nutrition: Nutrition;
  ingredients: Ingredient[];
  steps: string[];
}

// Numbers shown on a recipe card (calculated on the Home page)
export interface RecipeStats {
  rating: number; // average stars, 0 if no reviews
  reviews: number;
  likes: number;
}

export const RECIPE_CATEGORIES: string[] = ['Breakfast', 'Main Dish', 'Salad', 'Soup', 'Dessert', 'Snack'];

export const CUISINES: string[] = [
  'American',
  'Italian',
  'Mediterranean',
  'Middle Eastern',
  'Egyptian',
  'Asian',
  'Mexican',
  'Other',
];

export const INGREDIENT_CATEGORIES: string[] = [
  'Vegetables & Fruits',
  'Meat & Fish',
  'Dairy & Eggs',
  'Bakery & Grains',
  'Pantry & Spices',
  'Other',
];

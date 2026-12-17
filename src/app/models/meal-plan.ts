// mealPlans: id, userId, day, meal, recipeId
export interface MealPlan {
  id?: number;
  userId: number;
  day: string;
  meal: string;
  recipeId: number;
}

export const DAYS: string[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const MEALS: string[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

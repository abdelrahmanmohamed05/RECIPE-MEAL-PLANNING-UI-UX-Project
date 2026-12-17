import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { DAYS, MEALS, MealPlan } from '../models/meal-plan';
import { Recipe } from '../models/recipe';
import { AuthService } from '../services/auth.service';
import { MealPlanService } from '../services/meal-plan.service';
import { RecipeService } from '../services/recipe.service';

// MEMBER 5 - Simple weekly meal planner: day + meal + recipe
@Component({
  selector: 'app-meal-planner',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './meal-planner.component.html',
  styleUrl: './meal-planner.component.css',
})
export class MealPlannerComponent implements OnInit {
  days = DAYS;
  meals = MEALS;
  recipes: Recipe[] = [];
  plans: MealPlan[] = [];

  selectedDay = DAYS[0];
  selectedMeal = MEALS[0];
  selectedRecipeId: number | null = null;

  loading = true;
  message = '';
  errorMessage = '';

  constructor(
    private auth: AuthService,
    private mealPlanService: MealPlanService,
    private recipeService: RecipeService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      recipes: this.recipeService.getAll(),
      plans: this.mealPlanService.getByUser(this.auth.userId),
    }).subscribe({
      next: ({ recipes, plans }) => {
        this.recipes = recipes;
        this.plans = plans;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load the meal planner. Is JSON Server running?';
        this.loading = false;
      },
    });
  }

  getPlan(day: string, meal: string): MealPlan | undefined {
    return this.plans.find((plan) => plan.day === day && plan.meal === meal);
  }

  recipeTitle(recipeId: number): string {
    const recipe = this.recipes.find((r) => r.id === recipeId);
    return recipe ? recipe.title : 'Deleted recipe';
  }

  // Saves the selected recipe for the selected day and meal (replaces what was there).
  save(): void {
    this.message = '';
    this.errorMessage = '';
    if (this.selectedRecipeId === null) {
      this.errorMessage = 'Please choose a recipe.';
      return;
    }

    const existing = this.getPlan(this.selectedDay, this.selectedMeal);
    if (existing) {
      const updated: MealPlan = { ...existing, recipeId: this.selectedRecipeId };
      this.mealPlanService.update(updated).subscribe((saved) => {
        this.plans = this.plans.map((plan) => (plan.id === saved.id ? saved : plan));
        this.message = `Updated ${saved.day} ${saved.meal}.`;
      });
    } else {
      const plan: MealPlan = {
        userId: this.auth.userId,
        day: this.selectedDay,
        meal: this.selectedMeal,
        recipeId: this.selectedRecipeId,
      };
      this.mealPlanService.add(plan).subscribe((saved) => {
        this.plans = [...this.plans, saved];
        this.message = `Saved ${saved.day} ${saved.meal}.`;
      });
    }
  }

  remove(plan: MealPlan): void {
    this.mealPlanService.remove(plan.id!).subscribe(() => {
      this.plans = this.plans.filter((p) => p.id !== plan.id);
    });
  }
}

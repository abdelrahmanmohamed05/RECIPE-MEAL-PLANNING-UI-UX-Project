import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { DAYS, MEALS, MealPlan } from '../models/meal-plan';
import { Recipe } from '../models/recipe';
import { AuthService } from '../services/auth.service';
import { MealPlanService } from '../services/meal-plan.service';
import { RecipeService } from '../services/recipe.service';

// MEMBER 5 - Weekly meal planner: pick a recipe for breakfast, lunch, dinner and snack of each day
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

  form = new FormGroup({
    day: new FormControl(DAYS[0], { nonNullable: true, validators: [Validators.required] }),
    meal: new FormControl(MEALS[0], { nonNullable: true, validators: [Validators.required] }),
    recipeId: new FormControl<number | null>(null, [Validators.required]),
  });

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
    return this.recipes.find((r) => r.id === recipeId)?.title ?? 'Deleted recipe';
  }

  // Saves the selected recipe for the selected day and meal (replaces what was there).
  save(): void {
    this.message = '';
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { day, meal, recipeId } = this.form.getRawValue();
    const existing = this.getPlan(day, meal);
    if (existing) {
      this.mealPlanService.update({ ...existing, recipeId: recipeId! }).subscribe((saved) => {
        this.plans = this.plans.map((plan) => (plan.id === saved.id ? saved : plan));
        this.message = `Updated ${saved.day} ${saved.meal}.`;
      });
    } else {
      const plan: MealPlan = { userId: this.auth.userId, day, meal, recipeId: recipeId! };
      this.mealPlanService.add(plan).subscribe((saved) => {
        this.plans = [...this.plans, saved];
        this.message = `Saved ${saved.day} ${saved.meal}.`;
      });
    }
  }

  // Clicking an empty cell fills the form with that day and meal.
  pick(day: string, meal: string): void {
    this.form.patchValue({ day, meal });
  }

  remove(plan: MealPlan): void {
    this.mealPlanService.remove(plan.id!).subscribe(() => {
      this.plans = this.plans.filter((p) => p.id !== plan.id);
    });
  }
}

import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { concatMap, forkJoin, from, Observable, of, switchMap, toArray } from 'rxjs';
import { INGREDIENT_CATEGORIES } from '../models/recipe';
import { ShoppingItem } from '../models/shopping-item';
import { AuthService } from '../services/auth.service';
import { MealPlanService } from '../services/meal-plan.service';
import { RecipeService } from '../services/recipe.service';
import { ShoppingService } from '../services/shopping.service';

interface ShoppingGroup {
  category: string;
  items: ShoppingItem[];
}

// MEMBER 6 - Shopping list generated from the meal plan, grouped by category.
// Items can also be added by hand, marked as purchased, and deleted.
@Component({
  selector: 'app-shopping-list',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './shopping-list.component.html',
  styleUrl: './shopping-list.component.css',
})
export class ShoppingListComponent implements OnInit {
  items: ShoppingItem[] = [];
  categories = INGREDIENT_CATEGORIES;

  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    category: new FormControl('Other', { nonNullable: true, validators: [Validators.required] }),
  });

  loading = true;
  loadError = '';
  generating = false;
  message = '';
  errorMessage = '';

  constructor(
    private auth: AuthService,
    private shoppingService: ShoppingService,
    private mealPlanService: MealPlanService,
    private recipeService: RecipeService,
  ) {}

  ngOnInit(): void {
    this.shoppingService.getByUser(this.auth.userId).subscribe({
      next: (items) => {
        this.items = items;
        this.loading = false;
      },
      error: () => {
        this.loadError = 'Could not load the shopping list. Is JSON Server running?';
        this.loading = false;
      },
    });
  }

  // Items grouped by category, in the same order as INGREDIENT_CATEGORIES
  get groups(): ShoppingGroup[] {
    return this.categories
      .map((category) => ({
        category,
        items: this.items.filter((item) => (item.category || 'Other') === category),
      }))
      .filter((group) => group.items.length > 0);
  }

  get remainingCount(): number {
    return this.items.filter((item) => !item.purchased).length;
  }

  add(): void {
    const name = this.form.controls.name.value.trim();
    if (this.form.invalid || !name) {
      this.form.markAllAsTouched();
      return;
    }
    const item: ShoppingItem = {
      userId: this.auth.userId,
      name,
      category: this.form.controls.category.value,
      purchased: false,
    };
    this.shoppingService.add(item).subscribe((saved) => {
      this.items = [...this.items, saved];
      this.form.reset();
    });
  }

  // Reads the meal plan, collects the ingredients of every planned recipe,
  // and adds the ones that are not already on the list.
  generateFromMealPlan(): void {
    this.message = '';
    this.errorMessage = '';
    this.generating = true;

    forkJoin({
      plans: this.mealPlanService.getByUser(this.auth.userId),
      recipes: this.recipeService.getAll(),
    })
      .pipe(
        switchMap(({ plans, recipes }): Observable<ShoppingItem[]> => {
          const onList = new Set(this.items.map((item) => item.name.toLowerCase()));
          const newItems: ShoppingItem[] = [];
          for (const plan of plans) {
            const recipe = recipes.find((r) => r.id === plan.recipeId);
            for (const ingredient of recipe?.ingredients ?? []) {
              const key = ingredient.name.toLowerCase();
              if (!onList.has(key)) {
                onList.add(key);
                newItems.push({
                  userId: this.auth.userId,
                  name: ingredient.name,
                  category: ingredient.category,
                  purchased: false,
                });
              }
            }
          }
          if (plans.length === 0) {
            this.message = 'Your meal plan is empty. Add recipes in the Meal Planner first.';
          }
          // Save the new items one after another (JSON Server handles one write at a time best)
          return newItems.length > 0
            ? from(newItems).pipe(
                concatMap((item) => this.shoppingService.add(item)),
                toArray(),
              )
            : of([]);
        }),
      )
      .subscribe({
        next: (added) => {
          this.items = [...this.items, ...added];
          this.generating = false;
          if (added.length > 0) {
            this.message = `Added ${added.length} ingredients from your meal plan.`;
          } else if (!this.message) {
            this.message = 'Your list already has all the ingredients from your meal plan.';
          }
        },
        error: () => {
          this.errorMessage = 'Could not generate the list. Is JSON Server running?';
          this.generating = false;
        },
      });
  }

  togglePurchased(item: ShoppingItem): void {
    this.shoppingService.setPurchased(item.id!, !item.purchased).subscribe((saved) => {
      item.purchased = saved.purchased;
    });
  }

  remove(item: ShoppingItem): void {
    this.shoppingService.remove(item.id!).subscribe(() => {
      this.items = this.items.filter((i) => i.id !== item.id);
    });
  }

  clearPurchased(): void {
    const purchased = this.items.filter((item) => item.purchased);
    if (purchased.length === 0) {
      return;
    }
    from(purchased)
      .pipe(
        concatMap((item) => this.shoppingService.remove(item.id!)),
        toArray(),
      )
      .subscribe(() => {
        this.items = this.items.filter((item) => !item.purchased);
      });
  }
}

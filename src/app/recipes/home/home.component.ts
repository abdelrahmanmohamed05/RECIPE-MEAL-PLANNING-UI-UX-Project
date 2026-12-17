import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Recipe, RECIPE_CATEGORIES } from '../../models/recipe';
import { AuthService } from '../../services/auth.service';
import { RecipeService } from '../../services/recipe.service';

// MEMBER 2 - Home page with recipe cards
// MEMBER 3 - Title search + category filter
@Component({
  selector: 'app-home',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  recipes: Recipe[] = [];
  categories = RECIPE_CATEGORIES;
  searchText = '';
  selectedCategory = '';
  loading = true;
  errorMessage = '';

  constructor(
    public auth: AuthService,
    private recipeService: RecipeService,
  ) {}

  ngOnInit(): void {
    this.recipeService.getAll().subscribe({
      next: (recipes) => {
        this.recipes = recipes;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load recipes. Is JSON Server running (npm run server)?';
        this.loading = false;
      },
    });
  }

  get filteredRecipes(): Recipe[] {
    const text = this.searchText.trim().toLowerCase();
    return this.recipes.filter(
      (recipe) =>
        recipe.title.toLowerCase().includes(text) &&
        (this.selectedCategory === '' || recipe.category === this.selectedCategory),
    );
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedCategory = '';
  }
}

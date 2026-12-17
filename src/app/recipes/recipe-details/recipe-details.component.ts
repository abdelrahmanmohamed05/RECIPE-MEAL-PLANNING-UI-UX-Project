import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Favorite } from '../../models/favorite';
import { Recipe } from '../../models/recipe';
import { AuthService } from '../../services/auth.service';
import { FavoriteService } from '../../services/favorite.service';
import { RecipeService } from '../../services/recipe.service';

// MEMBER 3 - Recipe details (ingredients + preparation steps)
// The favorite button (MEMBER 5) and Edit/Delete buttons (MEMBER 4) live here too.
@Component({
  selector: 'app-recipe-details',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './recipe-details.component.html',
  styleUrl: './recipe-details.component.css',
})
export class RecipeDetailsComponent implements OnInit {
  recipe: Recipe | null = null;
  favorite: Favorite | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    public auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
    private favoriteService: FavoriteService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.recipeService.getById(id).subscribe({
      next: (recipe) => {
        this.recipe = recipe;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Recipe not found.';
        this.loading = false;
      },
    });

    if (this.auth.isLoggedIn()) {
      this.favoriteService.find(this.auth.userId, id).subscribe((list) => {
        this.favorite = list.length > 0 ? list[0] : null;
      });
    }
  }

  toggleFavorite(): void {
    if (!this.recipe) {
      return;
    }
    if (this.favorite) {
      this.favoriteService.remove(this.favorite.id!).subscribe(() => (this.favorite = null));
    } else {
      this.favoriteService
        .add(this.auth.userId, this.recipe.id!)
        .subscribe((favorite) => (this.favorite = favorite));
    }
  }

  deleteRecipe(): void {
    if (!this.recipe || !confirm(`Delete "${this.recipe.title}"?`)) {
      return;
    }
    this.recipeService.delete(this.recipe.id!).subscribe({
      next: () => this.router.navigate(['/home']),
      error: () => (this.errorMessage = 'Could not delete the recipe.'),
    });
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'placeholder.svg';
  }
}

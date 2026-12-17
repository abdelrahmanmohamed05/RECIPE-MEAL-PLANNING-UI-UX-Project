import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Favorite } from '../models/favorite';
import { Recipe } from '../models/recipe';
import { AuthService } from '../services/auth.service';
import { FavoriteService } from '../services/favorite.service';
import { RecipeService } from '../services/recipe.service';

interface FavoriteRow {
  favorite: Favorite;
  recipe: Recipe;
}

// MEMBER 5 - Favorites page
@Component({
  selector: 'app-favorites',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css',
})
export class FavoritesComponent implements OnInit {
  rows: FavoriteRow[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private auth: AuthService,
    private favoriteService: FavoriteService,
    private recipeService: RecipeService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      favorites: this.favoriteService.getByUser(this.auth.userId),
      recipes: this.recipeService.getAll(),
    }).subscribe({
      next: ({ favorites, recipes }) => {
        this.rows = [];
        for (const favorite of favorites) {
          const recipe = recipes.find((r) => r.id === favorite.recipeId);
          if (recipe) {
            this.rows.push({ favorite, recipe });
          }
        }
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load favorites. Is JSON Server running?';
        this.loading = false;
      },
    });
  }

  remove(row: FavoriteRow): void {
    this.favoriteService.remove(row.favorite.id!).subscribe(() => {
      this.rows = this.rows.filter((r) => r !== row);
    });
  }
}

import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Favorite } from '../../models/favorite';
import { Like } from '../../models/like';
import { Recipe } from '../../models/recipe';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth.service';
import { FavoriteService } from '../../services/favorite.service';
import { LikeService } from '../../services/like.service';
import { RecipeService } from '../../services/recipe.service';
import { UserService } from '../../services/user.service';

// MEMBER 3 - Recipe details: ingredients, steps, nutritional facts, author
// MEMBER 2 - Like button | MEMBER 5 - Favorite button | MEMBER 4 - Edit/Delete (owner only)
// Reviews and comments are child components: <app-recipe-reviews> and <app-recipe-comments>
@Component({
  selector: 'app-recipe-details',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './recipe-details.component.html',
  styleUrl: './recipe-details.component.css',
})
export class RecipeDetailsComponent implements OnInit {
  recipe: Recipe | null = null;
  author: User | null = null;
  likes: Like[] = [];
  favorite: Favorite | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    public auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
    private userService: UserService,
    private likeService: LikeService,
    private favoriteService: FavoriteService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({
      recipe: this.recipeService.getById(id),
      likes: this.likeService.getByRecipe(id),
    }).subscribe({
      next: ({ recipe, likes }) => {
        this.recipe = recipe;
        this.likes = likes;
        this.loading = false;
        this.userService.getById(recipe.userId).subscribe((user) => (this.author = user));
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

  get isOwner(): boolean {
    return !!this.recipe && this.recipe.userId === this.auth.userId;
  }

  get myLike(): Like | undefined {
    return this.likes.find((like) => like.userId === this.auth.userId);
  }

  toggleLike(): void {
    const myLike = this.myLike;
    if (myLike) {
      this.likeService.unlike(myLike.id!).subscribe(() => {
        this.likes = this.likes.filter((like) => like.id !== myLike.id);
      });
    } else if (this.recipe) {
      this.likeService.like(this.auth.userId, this.recipe.id!).subscribe((like) => {
        this.likes = [...this.likes, like];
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
}

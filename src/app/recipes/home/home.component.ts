import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { Follow } from '../../models/follow';
import { CUISINES, Recipe, RECIPE_CATEGORIES, RecipeStats } from '../../models/recipe';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth.service';
import { FollowService } from '../../services/follow.service';
import { LikeService } from '../../services/like.service';
import { RecipeService } from '../../services/recipe.service';
import { ReviewService } from '../../services/review.service';
import { UserService } from '../../services/user.service';

// MEMBER 2 - Home feed with recipe cards (+ ratings and likes on each card)
// MEMBER 3 - Search and filters: title/ingredient, category, cuisine, cooking time, people I follow
@Component({
  selector: 'app-home',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  recipes: Recipe[] = [];
  users: User[] = [];
  stats: Record<number, RecipeStats> = {};
  followingIds: number[] = [];

  categories = RECIPE_CATEGORIES;
  cuisines = CUISINES;
  timeOptions = [
    { label: 'Any time', value: 0 },
    { label: '15 min or less', value: 15 },
    { label: '30 min or less', value: 30 },
    { label: '45 min or less', value: 45 },
    { label: '1 hour or less', value: 60 },
  ];
  sortOptions = [
    { label: 'Newest', value: 'newest' },
    { label: 'Top rated', value: 'rating' },
    { label: 'Most liked', value: 'likes' },
    { label: 'Quickest', value: 'time' },
  ];

  // Reactive form for the search bar and filters
  filters = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    category: new FormControl('', { nonNullable: true }),
    cuisine: new FormControl('', { nonNullable: true }),
    maxTime: new FormControl(0, { nonNullable: true }),
    sort: new FormControl('newest', { nonNullable: true }),
    onlyFollowing: new FormControl(false, { nonNullable: true }),
  });

  loading = true;
  errorMessage = '';

  constructor(
    public auth: AuthService,
    private recipeService: RecipeService,
    private userService: UserService,
    private reviewService: ReviewService,
    private likeService: LikeService,
    private followService: FollowService,
  ) {}

  ngOnInit(): void {
    const following$ = this.auth.isLoggedIn()
      ? this.followService.getFollowing(this.auth.userId)
      : of([] as Follow[]);

    forkJoin({
      recipes: this.recipeService.getAll(),
      users: this.userService.getAll(),
      reviews: this.reviewService.getAll(),
      likes: this.likeService.getAll(),
      following: following$,
    }).subscribe({
      next: ({ recipes, users, reviews, likes, following }) => {
        this.recipes = recipes;
        this.users = users;
        this.followingIds = following.map((f) => f.followingId);
        for (const recipe of recipes) {
          const recipeReviews = reviews.filter((r) => r.recipeId === recipe.id);
          this.stats[recipe.id!] = {
            rating: ReviewService.average(recipeReviews),
            reviews: recipeReviews.length,
            likes: likes.filter((l) => l.recipeId === recipe.id).length,
          };
        }
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load recipes. Is JSON Server running (npm run server)?';
        this.loading = false;
      },
    });
  }

  get filteredRecipes(): Recipe[] {
    const { search, category, cuisine, maxTime, sort, onlyFollowing } = this.filters.getRawValue();
    const text = search.trim().toLowerCase();

    const result = this.recipes.filter((recipe) => {
      const matchesText =
        recipe.title.toLowerCase().includes(text) ||
        recipe.ingredients.some((i) => i.name.toLowerCase().includes(text));
      return (
        matchesText &&
        (category === '' || recipe.category === category) &&
        (cuisine === '' || recipe.cuisine === cuisine) &&
        (maxTime === 0 || recipe.cookingTime <= maxTime) &&
        (!onlyFollowing || this.followingIds.includes(recipe.userId))
      );
    });

    return result.sort((a, b) => {
      if (sort === 'rating') return this.stats[b.id!].rating - this.stats[a.id!].rating;
      if (sort === 'likes') return this.stats[b.id!].likes - this.stats[a.id!].likes;
      if (sort === 'time') return a.cookingTime - b.cookingTime;
      return b.id! - a.id!; // newest first
    });
  }

  get hasFilters(): boolean {
    const v = this.filters.getRawValue();
    return !!(v.search || v.category || v.cuisine || v.maxTime || v.onlyFollowing);
  }

  userName(userId: number): string {
    return this.users.find((u) => u.id === userId)?.username ?? 'unknown';
  }

  clearFilters(): void {
    this.filters.reset();
  }
}

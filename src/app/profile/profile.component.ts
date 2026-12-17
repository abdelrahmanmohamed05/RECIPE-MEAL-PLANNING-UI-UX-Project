import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { Follow } from '../models/follow';
import { Recipe } from '../models/recipe';
import { User } from '../models/user';
import { AuthService } from '../services/auth.service';
import { FollowService } from '../services/follow.service';
import { RecipeService } from '../services/recipe.service';
import { UserService } from '../services/user.service';

// MEMBER 1 - User profile: posted recipes, followers, following, follow / unfollow
@Component({
  selector: 'app-profile',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit, OnDestroy {
  user: User | null = null;
  recipes: Recipe[] = [];
  followers: Follow[] = []; // people following this user
  following: Follow[] = []; // people this user follows
  allUsers: User[] = [];
  loading = true;
  errorMessage = '';

  private routeSub?: Subscription;

  constructor(
    public auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private recipeService: RecipeService,
    private followService: FollowService,
  ) {}

  ngOnInit(): void {
    // Listen to the :id param, so clicking another profile from the followers list reloads the page.
    this.routeSub = this.route.paramMap.subscribe((params) => this.load(Number(params.get('id'))));
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  private load(id: number): void {
    this.loading = true;
    this.errorMessage = '';
    forkJoin({
      user: this.userService.getById(id),
      recipes: this.recipeService.getByUser(id),
      followers: this.followService.getFollowers(id),
      following: this.followService.getFollowing(id),
      allUsers: this.userService.getAll(),
    }).subscribe({
      next: (data) => {
        this.user = data.user;
        this.recipes = data.recipes;
        this.followers = data.followers;
        this.following = data.following;
        this.allUsers = data.allUsers;
        this.loading = false;
      },
      error: () => {
        this.user = null;
        this.errorMessage = 'User not found.';
        this.loading = false;
      },
    });
  }

  get isMe(): boolean {
    return !!this.user && this.user.id === this.auth.userId;
  }

  // My follow record for this profile (if I follow them)
  get myFollow(): Follow | undefined {
    return this.followers.find((f) => f.followerId === this.auth.userId);
  }

  userName(userId: number): string {
    return this.allUsers.find((u) => u.id === userId)?.username ?? 'unknown';
  }

  toggleFollow(): void {
    if (!this.user) {
      return;
    }
    const myFollow = this.myFollow;
    if (myFollow) {
      this.followService.unfollow(myFollow.id!).subscribe(() => {
        this.followers = this.followers.filter((f) => f.id !== myFollow.id);
      });
    } else {
      this.followService.follow(this.auth.userId, this.user.id!).subscribe((follow) => {
        this.followers = [...this.followers, follow];
      });
    }
  }

  editRecipe(recipe: Recipe): void {
    this.router.navigate(['/recipes', recipe.id, 'edit']);
  }

  deleteRecipe(recipe: Recipe): void {
    if (!confirm(`Delete "${recipe.title}"?`)) {
      return;
    }
    this.recipeService.delete(recipe.id!).subscribe(() => {
      this.recipes = this.recipes.filter((r) => r.id !== recipe.id);
    });
  }
}

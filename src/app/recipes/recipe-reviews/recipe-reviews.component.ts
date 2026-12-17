import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Review } from '../../models/review';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth.service';
import { ReviewService } from '../../services/review.service';
import { UserService } from '../../services/user.service';

// MEMBER 5 - Ratings and reviews (one review per user, the author cannot review their own recipe)
@Component({
  selector: 'app-recipe-reviews',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './recipe-reviews.component.html',
  styleUrl: './recipe-reviews.component.css',
})
export class RecipeReviewsComponent implements OnInit {
  @Input({ required: true }) recipeId!: number;
  @Input({ required: true }) ownerId!: number;

  reviews: Review[] = [];
  users: User[] = [];
  ratingOptions = [5, 4, 3, 2, 1];

  form = new FormGroup({
    rating: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(5)]),
    text: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(500)] }),
  });

  constructor(
    public auth: AuthService,
    private reviewService: ReviewService,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      reviews: this.reviewService.getByRecipe(this.recipeId),
      users: this.userService.getAll(),
    }).subscribe(({ reviews, users }) => {
      this.reviews = reviews;
      this.users = users;
      const mine = this.myReview;
      if (mine) {
        this.form.setValue({ rating: mine.rating, text: mine.text });
      }
    });
  }

  get average(): number {
    return ReviewService.average(this.reviews);
  }

  get myReview(): Review | undefined {
    return this.reviews.find((review) => review.userId === this.auth.userId);
  }

  get canReview(): boolean {
    return this.auth.isLoggedIn() && this.auth.userId !== this.ownerId;
  }

  userName(userId: number): string {
    return this.users.find((u) => u.id === userId)?.username ?? 'unknown';
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { rating, text } = this.form.getRawValue();
    const mine = this.myReview;
    const review: Review = {
      ...(mine ?? {}),
      userId: this.auth.userId,
      recipeId: this.recipeId,
      rating: Number(rating),
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    const request = mine ? this.reviewService.update(review) : this.reviewService.add(review);
    request.subscribe((saved) => {
      this.reviews = mine
        ? this.reviews.map((r) => (r.id === saved.id ? saved : r))
        : [saved, ...this.reviews];
    });
  }

  remove(): void {
    const mine = this.myReview;
    if (!mine) {
      return;
    }
    this.reviewService.remove(mine.id!).subscribe(() => {
      this.reviews = this.reviews.filter((r) => r.id !== mine.id);
      this.form.reset();
    });
  }
}

import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { RecipeComment } from '../../models/comment';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth.service';
import { CommentService } from '../../services/comment.service';
import { UserService } from '../../services/user.service';

// MEMBER 2 - Comments on a recipe (anyone logged in can comment, you can delete your own)
@Component({
  selector: 'app-recipe-comments',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './recipe-comments.component.html',
  styleUrl: './recipe-comments.component.css',
})
export class RecipeCommentsComponent implements OnInit {
  @Input({ required: true }) recipeId!: number;

  comments: RecipeComment[] = [];
  users: User[] = [];

  form = new FormGroup({
    text: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(300)],
    }),
  });

  constructor(
    public auth: AuthService,
    private commentService: CommentService,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      comments: this.commentService.getByRecipe(this.recipeId),
      users: this.userService.getAll(),
    }).subscribe(({ comments, users }) => {
      this.comments = comments;
      this.users = users;
    });
  }

  userName(userId: number): string {
    return this.users.find((u) => u.id === userId)?.username ?? 'unknown';
  }

  add(): void {
    const text = this.form.controls.text.value.trim();
    if (this.form.invalid || !text) {
      this.form.markAllAsTouched();
      return;
    }
    const comment: RecipeComment = {
      userId: this.auth.userId,
      recipeId: this.recipeId,
      text,
      createdAt: new Date().toISOString(),
    };
    this.commentService.add(comment).subscribe((saved) => {
      this.comments = [saved, ...this.comments];
      this.form.reset();
    });
  }

  remove(comment: RecipeComment): void {
    this.commentService.remove(comment.id!).subscribe(() => {
      this.comments = this.comments.filter((c) => c.id !== comment.id);
    });
  }
}

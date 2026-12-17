import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Recipe, RECIPE_CATEGORIES } from '../../models/recipe';
import { RecipeService } from '../../services/recipe.service';

// MEMBER 4 - Add Recipe / Edit Recipe form (same component for both)
@Component({
  selector: 'app-recipe-form',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './recipe-form.component.html',
  styleUrl: './recipe-form.component.css',
})
export class RecipeFormComponent implements OnInit {
  form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    image: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    cookingTime: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    ingredients: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    steps: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  categories = RECIPE_CATEGORIES;
  recipeId: number | null = null; // null = Add mode, number = Edit mode
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.recipeId = Number(id);
      this.recipeService.getById(this.recipeId).subscribe({
        next: (recipe) =>
          this.form.setValue({
            title: recipe.title,
            image: recipe.image,
            category: recipe.category,
            cookingTime: recipe.cookingTime,
            ingredients: recipe.ingredients.join('\n'),
            steps: recipe.steps.join('\n'),
          }),
        error: () => (this.errorMessage = 'Recipe not found.'),
      });
    }
  }

  save(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const recipe: Recipe = {
      title: value.title.trim(),
      image: value.image.trim(),
      category: value.category,
      cookingTime: Number(value.cookingTime),
      ingredients: this.toList(value.ingredients),
      steps: this.toList(value.steps),
    };

    if (!recipe.title || recipe.ingredients.length === 0 || recipe.steps.length === 0) {
      this.errorMessage = 'Please fill in the title, ingredients and steps.';
      return;
    }

    const request = this.recipeId
      ? this.recipeService.update(this.recipeId, recipe)
      : this.recipeService.create(recipe);

    request.subscribe({
      next: (saved) => this.router.navigate(['/recipes', saved.id]),
      error: () => (this.errorMessage = 'Could not save the recipe. Is JSON Server running?'),
    });
  }

  cancel(): void {
    this.router.navigate(this.recipeId ? ['/recipes', this.recipeId] : ['/home']);
  }

  // One item per line in the textarea -> array of strings.
  private toList(text: string): string[] {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  }
}

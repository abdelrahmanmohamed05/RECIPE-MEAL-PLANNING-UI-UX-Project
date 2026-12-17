import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CUISINES, Ingredient, INGREDIENT_CATEGORIES, Recipe, RECIPE_CATEGORIES } from '../../models/recipe';
import { AuthService } from '../../services/auth.service';
import { RecipeService } from '../../services/recipe.service';

type IngredientForm = FormGroup<{
  name: FormControl<string>;
  category: FormControl<string>;
}>;

const MAX_PHOTO_SIZE = 1024 * 1024; // 1 MB, photos are saved inside db.json

// MEMBER 4 - Post a recipe / Edit my recipe (same component for both).
// Reactive form with a FormArray for the ingredients and a photo upload.
@Component({
  selector: 'app-recipe-form',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './recipe-form.component.html',
  styleUrl: './recipe-form.component.css',
})
export class RecipeFormComponent implements OnInit {
  form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    image: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    cuisine: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    cookingTime: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    nutrition: new FormGroup({
      calories: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
      protein: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
      carbs: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
      fat: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    }),
    ingredients: new FormArray<IngredientForm>([], Validators.required),
    steps: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  categories = RECIPE_CATEGORIES;
  cuisines = CUISINES;
  ingredientCategories = INGREDIENT_CATEGORIES;
  nutritionFields = [
    { key: 'calories', label: 'Calories (kcal)' },
    { key: 'protein', label: 'Protein (g)' },
    { key: 'carbs', label: 'Carbs (g)' },
    { key: 'fat', label: 'Fat (g)' },
  ];

  recipeId: number | null = null; // null = Add mode, number = Edit mode
  ownerId: number | null = null;
  errorMessage = '';
  photoError = '';

  constructor(
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
  ) {}

  get ingredients(): FormArray<IngredientForm> {
    return this.form.controls.ingredients;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.addIngredient();
      return;
    }

    this.recipeId = Number(id);
    this.recipeService.getById(this.recipeId).subscribe({
      next: (recipe) => {
        this.ownerId = recipe.userId;
        if (recipe.userId !== this.auth.userId) {
          this.errorMessage = 'You can only edit your own recipes.';
          this.form.disable();
          return;
        }
        recipe.ingredients.forEach((ingredient) => this.addIngredient(ingredient));
        this.form.patchValue({
          title: recipe.title,
          image: recipe.image,
          category: recipe.category,
          cuisine: recipe.cuisine,
          cookingTime: recipe.cookingTime,
          nutrition: recipe.nutrition,
          steps: recipe.steps.join('\n'),
        });
      },
      error: () => (this.errorMessage = 'Recipe not found.'),
    });
  }

  addIngredient(ingredient?: Ingredient): void {
    this.ingredients.push(
      new FormGroup({
        name: new FormControl(ingredient?.name ?? '', { nonNullable: true, validators: [Validators.required] }),
        category: new FormControl(ingredient?.category ?? 'Other', {
          nonNullable: true,
          validators: [Validators.required],
        }),
      }),
    );
  }

  removeIngredient(index: number): void {
    this.ingredients.removeAt(index);
  }

  get isUploadedPhoto(): boolean {
    return this.form.controls.image.value.startsWith('data:');
  }

  clearPhoto(): void {
    this.form.controls.image.setValue('');
  }

  // Photo upload: the image is converted to a data URL and stored in the "image" field.
  onPhotoSelected(event: Event): void {
    this.photoError = '';
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      this.photoError = 'Please choose an image file.';
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      this.photoError = 'The photo must be smaller than 1 MB.';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      this.form.controls.image.setValue(reader.result as string);
      this.form.controls.image.markAsTouched();
    };
    reader.readAsDataURL(file);
  }

  save(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Please fix the highlighted fields.';
      return;
    }

    const value = this.form.getRawValue();
    const recipe: Recipe = {
      userId: this.ownerId ?? this.auth.userId,
      title: value.title.trim(),
      image: value.image.trim(),
      category: value.category,
      cuisine: value.cuisine,
      cookingTime: Number(value.cookingTime),
      nutrition: {
        calories: Number(value.nutrition.calories),
        protein: Number(value.nutrition.protein),
        carbs: Number(value.nutrition.carbs),
        fat: Number(value.nutrition.fat),
      },
      ingredients: value.ingredients
        .map((i) => ({ name: i.name.trim(), category: i.category }))
        .filter((i) => i.name.length > 0),
      steps: value.steps
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    };

    if (!recipe.title || recipe.ingredients.length === 0 || recipe.steps.length === 0) {
      this.errorMessage = 'Please fill in the title, at least one ingredient and the steps.';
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
}

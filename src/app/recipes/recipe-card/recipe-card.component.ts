import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Recipe, RecipeStats } from '../../models/recipe';

// MEMBER 2 - Recipe card (image, title, author, category, cuisine, cooking time, rating, likes).
// Extra buttons can be passed inside the tag, e.g. the Remove button on the Favorites page.
@Component({
  selector: 'app-recipe-card',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './recipe-card.component.html',
  styleUrl: './recipe-card.component.css',
})
export class RecipeCardComponent {
  @Input({ required: true }) recipe!: Recipe;
  @Input() authorName = '';
  @Input() stats: RecipeStats | null = null; // rating + likes, only on the Home page
}

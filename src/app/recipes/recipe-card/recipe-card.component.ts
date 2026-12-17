import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Recipe } from '../../models/recipe';

// MEMBER 2 - Recipe card (image, title, category, cooking time, link to details).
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

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'placeholder.svg';
  }
}

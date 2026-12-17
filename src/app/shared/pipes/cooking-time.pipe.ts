import { Pipe, PipeTransform } from '@angular/core';

// Custom pipe: 45 -> "45 min", 75 -> "1 h 15 min", 120 -> "2 h"
// Usage: {{ recipe.cookingTime | cookingTime }}
@Pipe({
  name: 'cookingTime',
  standalone: false,
})
export class CookingTimePipe implements PipeTransform {
  transform(minutes: number | null | undefined): string {
    if (!minutes || minutes <= 0) {
      return '-';
    }
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours === 0) {
      return `${rest} min`;
    }
    return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
  }
}

import { Pipe, PipeTransform } from '@angular/core';

// Custom pipe: 4 -> "★★★★☆", 3.6 -> "★★★★☆" (rounded, out of 5)
// Usage: {{ review.rating | stars }}
@Pipe({
  name: 'stars',
  standalone: false,
})
export class StarsPipe implements PipeTransform {
  transform(rating: number | null | undefined, max = 5): string {
    const full = Math.max(0, Math.min(max, Math.round(rating ?? 0)));
    return '★'.repeat(full) + '☆'.repeat(max - full);
  }
}

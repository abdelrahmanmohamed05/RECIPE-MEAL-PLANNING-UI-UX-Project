import { Directive, ElementRef, HostListener } from '@angular/core';

// Custom attribute directive: if an image fails to load, show a placeholder instead.
// Usage: <img appImageFallback [src]="recipe.image" />
@Directive({
  selector: 'img[appImageFallback]',
  standalone: false,
})
export class ImageFallbackDirective {
  private placeholder = 'placeholder.svg';

  constructor(private el: ElementRef<HTMLImageElement>) {}

  @HostListener('error')
  onError(): void {
    const img = this.el.nativeElement;
    if (!img.src.endsWith(this.placeholder)) {
      img.src = this.placeholder;
    }
  }
}

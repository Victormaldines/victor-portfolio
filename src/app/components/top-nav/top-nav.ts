import { NgOptimizedImage } from '@angular/common';
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-top-nav',
  imports: [NgOptimizedImage],
  templateUrl: './top-nav.html',
  styleUrl: './top-nav.css',
  host: {
    '[class.is-visible]': 'visible()',
  },
})
export class TopNav {
  readonly visible = input<boolean>(false);
  readonly returnToHero = output<void>();
  readonly focusProjects = output<void>();

  protected onReturnToHero(): void {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.returnToHero.emit();
  }

  protected onFocusProjects(): void {
    this.focusProjects.emit();
  }
}

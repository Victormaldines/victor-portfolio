import { NgOptimizedImage } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { PortfolioProjectSlot } from '../../core/portfolio.models';

@Component({
  selector: 'app-project-slot-card',
  imports: [NgOptimizedImage],
  templateUrl: './project-slot-card.html',
  styleUrl: './project-slot-card.css',
  host: {
    '[class.is-active]': 'active()',
  },
})
export class ProjectSlotCard {
  readonly slot = input.required<PortfolioProjectSlot>();
  readonly active = input<boolean>(false);
  readonly parallaxTransform = input<string>('translate3d(0, 0, 0)');
  readonly selectSlot = output<PortfolioProjectSlot>();

  protected onSelect(): void {
    this.selectSlot.emit(this.slot());
  }
}

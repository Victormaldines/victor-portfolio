import { Component, input, signal } from '@angular/core';
import { ProjectFeatureCard } from '../../core/portfolio.models';
import { ScrambleText } from '../scramble-text/scramble-text';

@Component({
  selector: 'app-feature-spotlight-grid',
  imports: [ScrambleText],
  templateUrl: './feature-spotlight-grid.html',
  styleUrl: './feature-spotlight-grid.css',
})
export class FeatureSpotlightGrid {
  readonly heading = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly features = input.required<readonly ProjectFeatureCard[]>();
  readonly colophonNote = input<string | undefined>(undefined);

  protected readonly hoveredIndex = signal<number | null>(null);
  protected readonly pointerCoords = signal<Readonly<Record<number, { x: number; y: number }>>>({});

  protected onCardPointerMove(index: number, event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.round(event.clientX - rect.left);
    const y = Math.round(event.clientY - rect.top);
    this.hoveredIndex.set(index);
    this.pointerCoords.update((prev) => ({ ...prev, [index]: { x, y } }));
  }

  protected onCardPointerLeave(index: number): void {
    if (this.hoveredIndex() === index) {
      this.hoveredIndex.set(null);
    }
  }

  protected getCoordX(index: number): number {
    return this.pointerCoords()[index]?.x ?? 180;
  }

  protected getCoordY(index: number): number {
    return this.pointerCoords()[index]?.y ?? 80;
  }
}

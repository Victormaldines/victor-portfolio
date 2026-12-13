import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-blueprint-grid',
  templateUrl: './blueprint-grid.html',
  styleUrl: './blueprint-grid.css',
  host: {
    '[class.tone-dark]': 'tone() === "dark"',
    '[class.tone-light]': 'tone() === "light"',
    'aria-hidden': 'true',
  },
})
export class BlueprintGrid {
  readonly tone = input<'dark' | 'light'>('dark');
  readonly cellPx = input<number>(115);
  readonly topLeftLabel = input<string>('COL 01');
  readonly topRightLabel = input<string>('COL 12');
  readonly showBottomMetric = input<boolean>(true);
  readonly revealProgress = input<number>(1);

  protected readonly columns = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  protected readonly horizontals = [14, 50, 86];

  protected readonly lineScale = computed(() => Math.max(0, Math.min(1, this.revealProgress())));
}

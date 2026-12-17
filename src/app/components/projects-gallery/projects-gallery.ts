import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { PortfolioProjectSlot } from '../../core/portfolio.models';
import { PortfolioService } from '../../core/portfolio.service';
import { BlueprintGrid } from '../blueprint-grid/blueprint-grid';
import { ProjectSlotCard } from '../project-slot-card/project-slot-card';
import { ScrambleText } from '../scramble-text/scramble-text';

@Component({
  selector: 'app-projects-gallery',
  imports: [BlueprintGrid, ProjectSlotCard, ScrambleText],
  templateUrl: './projects-gallery.html',
  styleUrl: './projects-gallery.css',
  host: {
    '[class.is-visible]': 'visible()',
    '[class.is-interactive]': 'interactive()',
    '(window:keydown)': 'onKeydown($event)',
  },
})
export class ProjectsGallery {
  private readonly portfolio = inject(PortfolioService);
  private readonly destroyRef = inject(DestroyRef);

  readonly visible = input<boolean>(false);
  readonly interactive = input<boolean>(false);
  readonly revealProgress = input<number>(0);
  readonly cellPx = input<number>(115);
  readonly exitUp = output<void>();

  private readonly slotItems = viewChildren<ElementRef<HTMLLIElement>>('slotItem');

  protected readonly projects = this.portfolio.projects;
  protected readonly activeIndex = this.portfolio.activeProjectIndex;
  protected readonly isFirst = this.portfolio.isFirstProject;
  protected readonly isLast = this.portfolio.isLastProject;
  protected readonly counter = this.portfolio.formattedCounter;
  protected readonly notice = this.portfolio.selectedNotice;

  protected readonly dragOffsetPx = signal(0);
  protected readonly isDragging = signal(false);

  private pointerActive = false;
  private dragStartX = 0;
  private dragMoved = false;
  private wheelAccumulator = 0;
  private wheelCooldown = 0;
  private arrivedAtFirstTime = 0;
  private enteredGalleryTime = 0;
  private upwardExitPressure = 0;
  private lastUpwardWheelTime = 0;

  constructor() {
    effect(() => {
      if (this.interactive()) {
        this.enteredGalleryTime = performance.now();
        this.upwardExitPressure = 0;
        this.wheelAccumulator = 0;
      }
    });

    afterNextRender(() => {
      const handleWheel = (e: WheelEvent) => this.onWheel(e);
      window.addEventListener('wheel', handleWheel, { passive: false });
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('wheel', handleWheel);
      });
    });
  }

  protected readonly gridDrawProgress = computed(() => {
    const p = this.revealProgress();
    return Math.max(0, Math.min(1, (p - 0.76) / 0.16));
  });

  protected readonly galleryOpacity = computed(() => {
    const p = this.revealProgress();
    return Math.max(0, Math.min(1, (p - 0.77) / 0.14));
  });

  protected readonly trackTransform = computed(() => {
    const idx = this.activeIndex();
    const drag = this.dragOffsetPx();
    // Subscribe to cellPx so viewport resize recomputes exact DOM offsets
    this.cellPx();
    const items = this.slotItems();
    let baseOffset = 0;
    if (items.length > idx && items.length > 0) {
      const firstLeft = items[0].nativeElement.offsetLeft;
      const targetLeft = items[idx].nativeElement.offsetLeft;
      baseOffset = -(targetLeft - firstLeft);
    }
    return `translate3d(${baseOffset + drag}px, 0, 0)`;
  });

  protected getParallaxShift(slotIndex: number): string {
    const delta = slotIndex - this.activeIndex();
    const dragNorm = this.dragOffsetPx() / 24;
    const shift = Math.max(-22, Math.min(22, delta * -10 + dragNorm));
    return `translate3d(${shift}px, 0, 0)`;
  }

  protected prevProject(): void {
    if (this.isFirst()) return;
    this.portfolio.clearNotice();
    const nextIdx = this.activeIndex() - 1;
    this.portfolio.setActiveProjectIndex(nextIdx);
    this.upwardExitPressure = 0;
    if (nextIdx === 0) {
      this.arrivedAtFirstTime = performance.now();
    }
  }

  protected nextProject(): void {
    if (this.isLast()) return;
    this.portfolio.clearNotice();
    this.upwardExitPressure = 0;
    this.portfolio.setActiveProjectIndex(this.activeIndex() + 1);
  }

  protected onSelectSlot(slot: PortfolioProjectSlot, index: number): void {
    if (this.dragMoved) {
      this.dragMoved = false;
      return;
    }
    this.portfolio.setActiveProjectIndex(index);
    this.portfolio.openProjectDetail(slot);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (!this.interactive() || event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button.control-btn')) return;

    this.pointerActive = true;
    this.dragStartX = event.clientX;
    this.dragMoved = false;
    this.isDragging.set(true);
    this.dragOffsetPx.set(0);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.pointerActive) return;
    const dx = event.clientX - this.dragStartX;
    if (Math.abs(dx) > 6) {
      this.dragMoved = true;
    }
    this.dragOffsetPx.set(dx);
  }

  protected onPointerUp(): void {
    if (!this.pointerActive) return;
    const dx = this.dragOffsetPx();
    this.pointerActive = false;
    this.isDragging.set(false);
    this.dragOffsetPx.set(0);

    if (dx < -65) {
      this.nextProject();
    } else if (dx > 65) {
      this.prevProject();
    }
  }

  protected onWheel(event: WheelEvent): void {
    if (!this.interactive()) return;

    const absX = Math.abs(event.deltaX);
    const absY = Math.abs(event.deltaY);

    // Explicit horizontal wheel or Shift+wheel always navigates slots only (never exits to Home)
    if (absX > absY && absX > 4) {
      event.preventDefault();
      this.upwardExitPressure = 0;
      this.accumulateHorizontalWheel(event.deltaX);
      return;
    }

    if (event.shiftKey && absY > 4) {
      event.preventDefault();
      this.upwardExitPressure = 0;
      this.accumulateHorizontalWheel(event.deltaY);
      return;
    }

    if (absY <= 3) return;

    // Gallery owns vertical wheel completely once active
    event.preventDefault();

    let dy = event.deltaY;
    if (event.deltaMode === 1) dy *= 32;
    else if (event.deltaMode === 2) dy *= window.innerHeight * 0.85;

    // Scrolling down: advance projects up to the last slot (clamped, never wraps back to 01)
    if (dy > 0) {
      this.upwardExitPressure = 0;
      if (performance.now() - this.enteredGalleryTime < 350) return;
      if (!this.isLast()) {
        this.accumulateHorizontalWheel(dy);
      }
      return;
    }

    // Scrolling up while NOT at slot 01: strictly walk back through the project list
    if (!this.isFirst()) {
      this.upwardExitPressure = 0;
      this.accumulateHorizontalWheel(dy);
      return;
    }

    // Already at slot 01: ignore residual momentum right after stepping 02 -> 01,
    // and only return to Home when the user deliberately forces upward scroll
    const now = performance.now();
    if (now - this.arrivedAtFirstTime < 550) {
      this.upwardExitPressure = 0;
      return;
    }

    if (now - this.lastUpwardWheelTime > 400) {
      this.upwardExitPressure = 0;
    }
    this.lastUpwardWheelTime = now;
    this.upwardExitPressure += Math.abs(dy);

    if (this.upwardExitPressure >= 220) {
      this.upwardExitPressure = 0;
      this.wheelAccumulator = 0;
      this.exitUp.emit();
    }
  }

  private accumulateHorizontalWheel(delta: number): void {
    const now = performance.now();
    if (now < this.wheelCooldown) return;
    // Reset accumulator if wheel direction reversed
    if (this.wheelAccumulator !== 0 && Math.sign(delta) !== Math.sign(this.wheelAccumulator)) {
      this.wheelAccumulator = 0;
    }
    this.wheelAccumulator += delta;
    if (Math.abs(this.wheelAccumulator) >= 55) {
      if (this.wheelAccumulator > 0) {
        this.nextProject();
      } else {
        this.prevProject();
      }
      this.wheelAccumulator = 0;
      this.wheelCooldown = now + 260;
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.interactive()) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextProject();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prevProject();
    }
  }
}

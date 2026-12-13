import { NgOptimizedImage } from '@angular/common';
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
  viewChild,
} from '@angular/core';
import { InkBleedRenderer } from '../../core/ink-bleed-renderer';
import { BlueprintGrid } from '../blueprint-grid/blueprint-grid';

@Component({
  selector: 'app-hero-ink-portal',
  imports: [BlueprintGrid, NgOptimizedImage],
  templateUrl: './hero-ink-portal.html',
  styleUrl: './hero-ink-portal.css',
  host: {
    '(window:resize)': 'onResize()',
    '(window:focus)': 'onWindowFocus()',
    '(document:visibilitychange)': 'onVisibilityChange()',
    '(window:pointermove)': 'onPointerMove($event)',
    '(window:pointerleave)': 'onPointerLeave()',
  },
})
export class HeroInkPortal {
  private readonly destroyRef = inject(DestroyRef);

  readonly progress = input.required<number>();
  readonly cellPx = input<number>(115);
  readonly enterProjects = output<void>();

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('inkCanvas');
  private renderer: InkBleedRenderer | null = null;

  protected readonly cursorOverInk = signal(false);
  protected readonly cursorX = signal(-100);
  protected readonly cursorY = signal(-100);

  private isFinePointer = false;

  protected readonly contentOpacity = computed(() => {
    const p = this.progress();
    const t = Math.max(0, Math.min(1, (p - 0.03) / 0.34));
    return 1 - t * t * (3 - 2 * t);
  });

  protected readonly contentTranslateY = computed(() => {
    const p = Math.min(0.45, this.progress());
    return p * -40;
  });

  protected readonly bustOpacity = computed(() => {
    const p = this.progress();
    const t = Math.max(0, Math.min(1, (p - 0.02) / 0.32));
    return 0.34 * (1 - t * t * (3 - 2 * t));
  });

  protected readonly gridOpacity = computed(() => {
    const p = this.progress();
    const t = Math.max(0, Math.min(1, (p - 0.04) / 0.4));
    return 1 - t * t * (3 - 2 * t);
  });

  protected readonly isHeroInteractive = computed(() => this.progress() < 0.32);

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvasRef().nativeElement;
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      this.renderer = new InkBleedRenderer(canvas, {
        logoSrc: 'assets/logo-white.png',
        reducedMotion: mq.matches,
      });
      this.renderer.setProgress(this.progress());

      const handleMotionChange = (e: MediaQueryListEvent) => {
        this.renderer?.setReducedMotion(e.matches);
      };
      mq.addEventListener('change', handleMotionChange);

      this.destroyRef.onDestroy(() => {
        mq.removeEventListener('change', handleMotionChange);
        this.renderer?.destroy();
        this.renderer = null;
      });
    });

    effect(() => {
      const p = this.progress();
      this.renderer?.setProgress(p);
      if (p > 0.25 && this.cursorOverInk()) {
        this.cursorOverInk.set(false);
      }
    });
  }

  protected onResize(): void {
    this.renderer?.resize();
  }

  protected onWindowFocus(): void {
    this.renderer?.redraw();
  }

  protected onVisibilityChange(): void {
    if (!document.hidden) {
      this.renderer?.redraw();
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.renderer || this.progress() > 0.3) {
      if (this.cursorOverInk()) this.cursorOverInk.set(false);
      return;
    }
    const inside = this.renderer.handlePointerMove(event.clientX, event.clientY);
    if (this.isFinePointer && event.pointerType === 'mouse') {
      this.cursorX.set(event.clientX);
      this.cursorY.set(event.clientY);
      this.cursorOverInk.set(inside);
    }
  }

  protected onPointerLeave(): void {
    this.renderer?.handlePointerLeave();
    this.cursorOverInk.set(false);
  }

  protected onEnterProjectsClick(): void {
    this.enterProjects.emit();
  }
}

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
import { ScrambleText } from '../scramble-text/scramble-text';

@Component({
  selector: 'app-hero-ink-portal',
  imports: [BlueprintGrid, NgOptimizedImage, ScrambleText],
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
  protected readonly introProgress = signal(1);
  protected readonly introVeilVisible = signal(true);

  private isFinePointer = false;
  private introStarted = false;
  private introRafId: number | null = null;
  private introFallbackTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly effectiveProgress = computed(() =>
    Math.max(this.progress(), this.introProgress())
  );

  protected readonly heroTextRevealed = computed(() => this.effectiveProgress() < 0.42);

  protected readonly contentOpacity = computed(() => {
    const p = this.effectiveProgress();
    const t = Math.max(0, Math.min(1, (p - 0.03) / 0.34));
    return 1 - t * t * (3 - 2 * t);
  });

  protected readonly contentTranslateY = computed(() => {
    const p = Math.min(0.45, this.effectiveProgress());
    return p * -40;
  });

  protected readonly bustOpacity = computed(() => {
    const p = this.effectiveProgress();
    const t = Math.max(0, Math.min(1, (p - 0.02) / 0.32));
    return 0.34 * (1 - t * t * (3 - 2 * t));
  });

  protected readonly gridOpacity = computed(() => {
    const p = this.effectiveProgress();
    const t = Math.max(0, Math.min(1, (p - 0.04) / 0.4));
    return 1 - t * t * (3 - 2 * t);
  });

  protected readonly isHeroInteractive = computed(() => this.effectiveProgress() < 0.32);

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvasRef().nativeElement;
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      const skipIntro = mq.matches || this.progress() > 0.02 || window.scrollY > 40;
      if (skipIntro) {
        this.introProgress.set(0);
        this.introVeilVisible.set(false);
      }

      const initialProgress = skipIntro ? this.progress() : 1;

      this.renderer = new InkBleedRenderer(canvas, {
        logoSrc: 'assets/logo-white.png',
        reducedMotion: mq.matches,
        initialProgress,
        onReady: () => {
          if (!skipIntro) {
            this.beginIntroAbsorption();
          }
        },
      });
      this.renderer.setProgress(initialProgress);

      if (!skipIntro) {
        // Safety fallback so initial paper veil never lingers if image load stalls
        this.introFallbackTimer = setTimeout(() => {
          this.beginIntroAbsorption();
        }, 420);
      }

      const handleMotionChange = (e: MediaQueryListEvent) => {
        this.renderer?.setReducedMotion(e.matches);
        if (e.matches) {
          this.cancelIntro();
        }
      };
      mq.addEventListener('change', handleMotionChange);

      this.destroyRef.onDestroy(() => {
        this.cancelIntro();
        mq.removeEventListener('change', handleMotionChange);
        this.renderer?.destroy();
        this.renderer = null;
      });
    });

    effect(() => {
      // Cancel intro immediately if the user begins scrolling away from top
      if (this.progress() > 0.02 && this.introProgress() > 0) {
        this.cancelIntro();
      }
      const p = this.effectiveProgress();
      this.renderer?.setProgress(p);
      if (p > 0.25 && this.cursorOverInk()) {
        this.cursorOverInk.set(false);
      }
    });
  }

  private beginIntroAbsorption(): void {
    if (this.introStarted) return;
    this.introStarted = true;
    if (this.introFallbackTimer !== null) {
      clearTimeout(this.introFallbackTimer);
      this.introFallbackTimer = null;
    }

    // Release static paper veil right after WebGL2 has painted solid #f3f3f3 ink
    // and start absorbing immediately with cubic ease-out (minimal white hold, silky settle into VM)
    const durationMs = 950;
    const startTime = performance.now();

    const step = (now: number) => {
      if (this.introVeilVisible()) {
        this.introVeilVisible.set(false);
      }
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      this.introProgress.set(Math.max(0, 1 - eased));

      if (t < 1) {
        this.introRafId = requestAnimationFrame(step);
      } else {
        this.introProgress.set(0);
        this.introRafId = null;
      }
    };

    this.introRafId = requestAnimationFrame(step);
  }

  private cancelIntro(): void {
    if (this.introFallbackTimer !== null) {
      clearTimeout(this.introFallbackTimer);
      this.introFallbackTimer = null;
    }
    if (this.introRafId !== null) {
      cancelAnimationFrame(this.introRafId);
      this.introRafId = null;
    }
    this.introStarted = true;
    this.introVeilVisible.set(false);
    this.introProgress.set(0);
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
    if (!this.renderer || this.effectiveProgress() > 0.3) {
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

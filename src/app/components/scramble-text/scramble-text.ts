import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

const DEFAULT_CHARACTERS = '01<>[]{}/\\|=~^';
const NOISE_EVERY_MS = 45;

function computeSettleTimes(glyphs: readonly string[], gapMs: number): readonly number[] {
  return glyphs.map((_, index) => {
    const scatter = Math.sin(index * 7.31 + glyphs.length * 1.7) * 0.5 + 0.5;
    return (index + scatter * 2.5) * gapMs;
  });
}

@Component({
  selector: 'app-scramble-text',
  templateUrl: './scramble-text.html',
  styleUrl: './scramble-text.css',
})
export class ScrambleText {
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  readonly text = input.required<string>();
  readonly speed = input<number>(40);
  readonly delay = input<number>(0);
  readonly characters = input<string>(DEFAULT_CHARACTERS);
  readonly trigger = input<'load' | 'in-view'>('load');
  readonly once = input<boolean>(true);
  readonly play = input<boolean | undefined>(undefined);

  private readonly outputRef = viewChild<ElementRef<HTMLSpanElement>>('output');
  private readonly inView = signal(false);

  protected readonly phase = signal<'static' | 'armed' | 'play'>('static');

  private rafId: number | null = null;
  private observer: IntersectionObserver | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.stopAnimation();
      this.disconnectObserver();
    });

    // Manage IntersectionObserver when trigger === 'in-view' and uncontrolled
    effect((onCleanup) => {
      const trig = this.trigger();
      const controlled = this.play();
      const onceMode = this.once();

      this.disconnectObserver();

      if (controlled !== undefined || trig !== 'in-view') {
        return;
      }

      if (typeof IntersectionObserver === 'undefined') {
        this.inView.set(true);
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting) {
            this.inView.set(true);
            if (onceMode) {
              observer.disconnect();
            }
          } else if (!onceMode) {
            this.inView.set(false);
          }
        },
        { threshold: 0.3 }
      );

      observer.observe(this.hostRef.nativeElement);
      this.observer = observer;

      onCleanup(() => {
        observer.disconnect();
        if (this.observer === observer) {
          this.observer = null;
        }
      });
    });

    // Drive scramble phase & animation frame loop
    effect((onCleanup) => {
      const targetText = this.text();
      const gap = Math.max(this.speed(), 1);
      const delayMs = Math.max(this.delay(), 0);
      const rawChars = this.characters();
      const pool = rawChars.length > 0 ? rawChars : '#';
      const trig = this.trigger();
      const controlled = this.play();
      const visibleInView = this.inView();
      const outputEl = this.outputRef()?.nativeElement;

      if (!outputEl) return;

      this.stopAnimation();

      const reducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion || targetText.length === 0) {
        this.phase.set('static');
        outputEl.textContent = targetText;
        outputEl.style.visibility = 'visible';
        return;
      }

      const shouldPlay =
        controlled !== undefined ? controlled : trig === 'load' ? true : visibleInView;

      if (!shouldPlay) {
        this.phase.set('armed');
        outputEl.textContent = targetText;
        outputEl.style.visibility = 'hidden';
        return;
      }

      this.phase.set('play');
      const glyphs = Array.from(targetText);
      const times = computeSettleTimes(glyphs, gap);
      const end = times.reduce((max, t) => (t > max ? t : max), 0);
      const start = performance.now() + delayMs;
      let lastWritten = -Infinity;

      // Hide until the first rAF frame writes scrambled glyphs (prevents unscrambled flash)
      outputEl.textContent = targetText;
      outputEl.style.visibility = 'hidden';

      const writeFrame = (elapsed: number): void => {
        if (elapsed >= end) {
          outputEl.textContent = targetText;
          outputEl.style.visibility = 'visible';
          this.stopAnimation();
          return;
        }

        let next = '';
        for (let i = 0; i < glyphs.length; i++) {
          const glyph = glyphs[i];
          if (/\s/.test(glyph) || elapsed >= (times[i] ?? 0)) {
            next += glyph;
          } else {
            next += pool[Math.floor(Math.random() * pool.length)];
          }
        }
        outputEl.textContent = next;
        outputEl.style.visibility = 'visible';
      };

      const tick = (now: number): void => {
        const elapsed = now - start;
        if (elapsed >= end) {
          outputEl.textContent = targetText;
          outputEl.style.visibility = 'visible';
          this.rafId = null;
          return;
        }
        if (elapsed >= 0 && now - lastWritten >= NOISE_EVERY_MS) {
          lastWritten = now;
          writeFrame(elapsed);
        }
        this.rafId = requestAnimationFrame(tick);
      };

      this.rafId = requestAnimationFrame(tick);

      onCleanup(() => {
        this.stopAnimation();
      });
    });
  }

  private stopAnimation(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private disconnectObserver(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}

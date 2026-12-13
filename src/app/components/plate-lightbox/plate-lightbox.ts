import { NgOptimizedImage } from '@angular/common';
import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

export interface LightboxSlide {
  readonly figure: string;
  readonly caption: string;
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

@Component({
  selector: 'app-plate-lightbox',
  imports: [NgOptimizedImage],
  templateUrl: './plate-lightbox.html',
  styleUrl: './plate-lightbox.css',
  host: {
    '(window:keydown)': 'onKeydown($event)',
  },
})
export class PlateLightbox {
  readonly slides = input<readonly LightboxSlide[]>([]);
  readonly activeIndex = input<number | null>(null);
  readonly closeLightbox = output<void>();
  readonly changeIndex = output<number>();

  private readonly dialogRef = viewChild<ElementRef<HTMLDivElement>>('lightboxDialog');

  protected readonly isOpen = computed(() => {
    const idx = this.activeIndex();
    return idx !== null && idx >= 0 && idx < this.slides().length;
  });

  protected readonly currentSlide = computed(() => {
    const idx = this.activeIndex();
    const list = this.slides();
    if (idx === null || idx < 0 || idx >= list.length) return null;
    return list[idx];
  });

  protected readonly prevSlide = computed(() => {
    const idx = this.activeIndex();
    const list = this.slides();
    if (idx === null || idx <= 0 || idx >= list.length) return null;
    return list[idx - 1];
  });

  protected readonly nextSlide = computed(() => {
    const idx = this.activeIndex();
    const list = this.slides();
    if (idx === null || idx < 0 || idx >= list.length - 1) return null;
    return list[idx + 1];
  });

  protected readonly canPrev = computed(() => this.prevSlide() !== null);
  protected readonly canNext = computed(() => this.nextSlide() !== null);

  // GlareCard interactive 3D tilt & pointer-tracked specular sheen state
  protected readonly isHovered = signal(false);
  protected readonly glareActive = signal(false);
  protected readonly pointerX = signal(50);
  protected readonly pointerY = signal(50);
  protected readonly rotateX = signal(0);
  protected readonly rotateY = signal(0);
  protected readonly bgX = signal(50);
  protected readonly bgY = signal(50);

  private enterTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.resetGlare();
        queueMicrotask(() => {
          this.dialogRef()?.nativeElement.focus();
        });
      }
    });
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeLightbox.emit();
    }
  }

  protected onPrev(): void {
    const idx = this.activeIndex();
    if (idx !== null && idx > 0) {
      this.resetGlare();
      this.changeIndex.emit(idx - 1);
    }
  }

  protected onNext(): void {
    const idx = this.activeIndex();
    if (idx !== null && idx < this.slides().length - 1) {
      this.resetGlare();
      this.changeIndex.emit(idx + 1);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeLightbox.emit();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.onPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.onNext();
    }
  }

  protected onCardPointerEnter(): void {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    this.isHovered.set(true);
    if (this.enterTimer) clearTimeout(this.enterTimer);
    this.enterTimer = setTimeout(() => {
      this.glareActive.set(true);
    }, 220);
  }

  protected onCardPointerMove(event: PointerEvent): void {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const el = event.currentTarget as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    const dx = px - 50;
    const dy = py - 50;

    this.pointerX.set(px);
    this.pointerY.set(py);
    this.rotateY.set(Number((-(dx / 50) * 5.2).toFixed(2)));
    this.rotateX.set(Number(((dy / 50) * 4.8).toFixed(2)));
    this.bgX.set(Number((50 + px / 4 - 12.5).toFixed(2)));
    this.bgY.set(Number((50 + py / 3 - 16.67).toFixed(2)));
  }

  protected onCardPointerLeave(): void {
    this.resetGlare();
  }

  private resetGlare(): void {
    if (this.enterTimer) {
      clearTimeout(this.enterTimer);
      this.enterTimer = null;
    }
    this.isHovered.set(false);
    this.glareActive.set(false);
    this.rotateX.set(0);
    this.rotateY.set(0);
  }
}

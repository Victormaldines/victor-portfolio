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
import { PortfolioProjectSlot } from '../../core/portfolio.models';
import { CodeBlock } from '../code-block/code-block';
import { FeatureSpotlightGrid } from '../feature-spotlight-grid/feature-spotlight-grid';
import { LightboxSlide, PlateLightbox } from '../plate-lightbox/plate-lightbox';
import { ScrambleText } from '../scramble-text/scramble-text';
import { TechChip } from '../tech-chip/tech-chip';

@Component({
  selector: 'app-project-detail-modal',
  imports: [NgOptimizedImage, PlateLightbox, FeatureSpotlightGrid, ScrambleText, TechChip, CodeBlock],
  templateUrl: './project-detail-modal.html',
  styleUrl: './project-detail-modal.css',
  host: {
    '(window:keydown.escape)': 'onEscape()',
  },
})
export class ProjectDetailModal {
  readonly project = input<PortfolioProjectSlot | null>(null);
  readonly nextSlot = input<PortfolioProjectSlot | null>(null);
  readonly closeModal = output<void>();
  readonly selectNext = output<PortfolioProjectSlot>();

  private readonly scrollerRef = viewChild<ElementRef<HTMLDivElement>>('modalScroller');
  private readonly closeBtnRef = viewChild<ElementRef<HTMLButtonElement>>('backBtn');

  protected readonly detail = computed(() => this.project()?.detail ?? null);
  protected readonly lightboxIndex = signal<number | null>(null);

  protected readonly allSlides = computed<readonly LightboxSlide[]>(() => {
    const d = this.detail();
    if (!d) return [];
    const primary = d.visualPlates.map((p) => ({
      figure: p.figure,
      caption: p.caption,
      src: p.src,
      width: p.width,
      height: p.height,
      alt: p.alt,
    }));
    const secondary = (d.secondaryPlates ?? []).map((p) => ({
      figure: p.figure,
      caption: p.caption,
      src: p.src,
      width: p.width,
      height: p.height,
      alt: p.alt,
    }));
    const tertiary = (d.tertiaryPlates ?? []).map((p) => ({
      figure: p.figure,
      caption: p.caption,
      src: p.src,
      width: p.width,
      height: p.height,
      alt: p.alt,
    }));
    return [...primary, ...secondary, ...tertiary];
  });

  constructor() {
    effect((onCleanup) => {
      const active = this.project();
      if (active) {
        this.lightboxIndex.set(null);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        queueMicrotask(() => {
          const scroller = this.scrollerRef()?.nativeElement;
          if (scroller) scroller.scrollTop = 0;
          this.closeBtnRef()?.nativeElement.focus();
        });
        onCleanup(() => {
          document.body.style.overflow = prevOverflow;
        });
      }
    });
  }

  protected openSlideByFigure(figure: string): void {
    const idx = this.allSlides().findIndex((s) => s.figure === figure);
    if (idx >= 0) {
      this.lightboxIndex.set(idx);
    }
  }

  protected closeLightbox(): void {
    this.lightboxIndex.set(null);
  }

  protected setLightboxIndex(index: number): void {
    this.lightboxIndex.set(index);
  }

  protected onClose(): void {
    this.lightboxIndex.set(null);
    this.closeModal.emit();
  }

  protected onEscape(): void {
    // If lightbox is open, PlateLightbox handles Escape first and closes only itself
    if (this.lightboxIndex() !== null) return;
    if (this.project()) {
      this.closeModal.emit();
    }
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal.emit();
    }
  }

  protected onBackdropWheel(event: WheelEvent): void {
    if (this.lightboxIndex() !== null) return;
    const scroller = this.scrollerRef()?.nativeElement;
    if (!scroller) return;
    if (!scroller.contains(event.target as Node | null)) {
      scroller.scrollTop += event.deltaY;
    }
  }

  protected onSelectNext(): void {
    const next = this.nextSlot();
    if (!next) return;
    if (next.status === 'published' && next.detail) {
      this.selectNext.emit(next);
    } else {
      this.closeModal.emit();
    }
  }
}

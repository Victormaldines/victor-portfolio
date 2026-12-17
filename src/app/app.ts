import { afterNextRender, Component, computed, DestroyRef, inject } from '@angular/core';
import { HeroInkPortal } from './components/hero-ink-portal/hero-ink-portal';
import { ProjectDetailModal } from './components/project-detail-modal/project-detail-modal';
import { ProjectsGallery } from './components/projects-gallery/projects-gallery';
import { TopNav } from './components/top-nav/top-nav';
import { PortfolioProjectSlot } from './core/portfolio.models';
import { PortfolioService } from './core/portfolio.service';

@Component({
  selector: 'app-root',
  imports: [TopNav, HeroInkPortal, ProjectsGallery, ProjectDetailModal],
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    '(window:scroll)': 'onScroll()',
    '(window:resize)': 'onResize()',
  },
})
export class App {
  private readonly portfolio = inject(PortfolioService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly portalProgress = this.portfolio.portalProgress;
  protected readonly gridCellPx = this.portfolio.gridCellPx;
  protected readonly isNavVisible = this.portfolio.isNavVisible;
  protected readonly isGalleryVisible = this.portfolio.isGalleryVisible;
  protected readonly isGalleryInteractive = this.portfolio.isGalleryInteractive;
  protected readonly inspectedProject = this.portfolio.inspectedProject;

  protected readonly nextInspectedSlot = computed(() => {
    const current = this.inspectedProject();
    if (!current) return null;
    const list = this.portfolio.projects();
    const idx = list.findIndex((p) => p.id === current.id);
    if (idx < 0 || idx + 1 >= list.length) return null;
    return list[idx + 1];
  });

  // Frame-rate-independent inertial scroll damping (Lenis-like fluidity)
  private static readonly PORTAL_SNAP_THRESHOLD = 0.42;
  private static readonly PORTAL_SCROLL_SNAP_DELAY_MS = 2000;

  private targetScrollY = 0;
  private wheelGlideActive = false;
  private dampedProgress = 0;
  private rawProgress = 0;
  private lastTickTime = 0;
  private loopRafId: number | null = null;
  private smoothScrollRaf: number | null = null;
  private scrollSnapTimer: ReturnType<typeof setTimeout> | null = null;
  private resizeSnapTimer: ReturnType<typeof setTimeout> | null = null;
  private isResizingSync = false;

  constructor() {
    afterNextRender(() => {
      this.targetScrollY = window.scrollY;
      this.syncLayoutAndProgress(true);

      const handleWheel = (e: WheelEvent) => this.onWheelGlide(e);
      window.addEventListener('wheel', handleWheel, { passive: false });

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('wheel', handleWheel);
        this.clearSnapTimers();
        if (this.loopRafId !== null) cancelAnimationFrame(this.loopRafId);
        if (this.smoothScrollRaf !== null) cancelAnimationFrame(this.smoothScrollRaf);
      });
    });
  }

  private onWheelGlide(event: WheelEvent): void {
    if (this.portfolio.isModalOpen()) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (event.ctrlKey || event.shiftKey) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    const maxScroll = this.getMaxPortalScroll();

    // Once the gallery is interactive, ProjectsGallery is the sole owner of wheel events.
    // Returning to Home via wheel only happens when ProjectsGallery explicitly emits (exitUp)
    // after deliberate upward scroll pressure at slot 01.
    if (this.portfolio.isGalleryInteractive()) {
      if (window.scrollY < maxScroll - 2) {
        this.wheelGlideActive = false;
        this.targetScrollY = maxScroll;
        window.scrollTo(0, maxScroll);
        this.updateRawProgress();
      }
      return;
    }

    // Intercept vertical wheel inside the ink portal for silky damped scroll inertia
    event.preventDefault();
    this.clearSnapTimers();
    if (this.smoothScrollRaf !== null) {
      cancelAnimationFrame(this.smoothScrollRaf);
      this.smoothScrollRaf = null;
    }

    if (!this.wheelGlideActive) {
      this.targetScrollY = window.scrollY;
      this.wheelGlideActive = true;
    }

    // Normalize line/page wheel deltas across browsers & mice
    let dy = event.deltaY;
    if (event.deltaMode === 1) dy *= 32;
    else if (event.deltaMode === 2) dy *= window.innerHeight * 0.85;

    // Slightly tempered velocity (0.82x) so slow scrolling reveals every ink curl cleanly
    this.targetScrollY = Math.max(0, Math.min(maxScroll, this.targetScrollY + dy * 0.82));
    this.ensureLoopRunning();
    this.scheduleScrollSnap(App.PORTAL_SCROLL_SNAP_DELAY_MS);
  }

  protected onScroll(): void {
    if (this.isResizingSync) return;
    if (!this.wheelGlideActive && this.smoothScrollRaf === null) {
      this.targetScrollY = window.scrollY;
      this.scheduleScrollSnap(App.PORTAL_SCROLL_SNAP_DELAY_MS);
    }
    this.updateRawProgress();
    this.ensureLoopRunning();
  }

  protected onResize(): void {
    this.portfolio.setGridCellPx(window.innerWidth);

    const prevProgress = this.rawProgress;
    const newMaxScroll = this.getMaxPortalScroll();

    // Preserve the user's current section across viewport resizes so scrollHeight changes
    // (e.g. mobile <-> desktop runway or DevTools open/close) never strand the page in white ink.
    let preservedProgress: number;
    if (
      this.portfolio.isModalOpen() ||
      this.portfolio.isGalleryInteractive() ||
      this.portfolio.portalProgress() >= 0.76 ||
      prevProgress >= 0.76
    ) {
      preservedProgress = 1;
    } else if (prevProgress <= 0.12 && this.portfolio.portalProgress() <= 0.12) {
      preservedProgress = 0;
    } else {
      preservedProgress = prevProgress;
    }

    const alignedY = Math.round(preservedProgress * newMaxScroll);
    this.clearSnapTimers();
    this.wheelGlideActive = false;
    if (this.smoothScrollRaf !== null) {
      cancelAnimationFrame(this.smoothScrollRaf);
      this.smoothScrollRaf = null;
    }

    this.isResizingSync = true;
    window.scrollTo(0, alignedY);
    this.targetScrollY = alignedY;
    this.rawProgress = preservedProgress;
    this.dampedProgress = preservedProgress;
    this.portfolio.setPortalProgress(preservedProgress);
    queueMicrotask(() => {
      this.isResizingSync = false;
    });

    // If resized mid-transition, resolve cleanly to Projetos (>= threshold) or Home (< threshold)
    if (preservedProgress > 0.01 && preservedProgress < 0.99) {
      this.resizeSnapTimer = setTimeout(() => {
        this.resizeSnapTimer = null;
        this.snapPortalByThreshold();
      }, 150);
    }
  }

  protected enterProjects(): void {
    this.clearSnapTimers();
    this.wheelGlideActive = false;
    const targetY = this.getMaxPortalScroll();
    this.animateScrollTo(targetY, 1350);
  }

  protected returnToHero(): void {
    this.clearSnapTimers();
    this.wheelGlideActive = false;
    this.portfolio.clearNotice();
    this.animateScrollTo(0, 1150);
  }

  protected focusProjects(): void {
    const targetY = this.getMaxPortalScroll();
    if (window.scrollY < targetY - 4) {
      this.clearSnapTimers();
      this.wheelGlideActive = false;
      this.animateScrollTo(targetY, 700);
    }
  }

  protected closeProjectModal(): void {
    this.portfolio.closeProjectDetail();
  }

  protected inspectNextProject(slot: PortfolioProjectSlot): void {
    const idx = this.portfolio.projects().findIndex((p) => p.id === slot.id);
    if (idx >= 0) {
      this.portfolio.setActiveProjectIndex(idx);
    }
    this.portfolio.openProjectDetail(slot);
  }

  private syncLayoutAndProgress(immediate: boolean): void {
    this.portfolio.setGridCellPx(window.innerWidth);
    this.updateRawProgress();
    if (immediate) {
      this.dampedProgress = this.rawProgress;
      this.portfolio.setPortalProgress(this.dampedProgress);
    } else {
      this.ensureLoopRunning();
    }
  }

  private updateRawProgress(): void {
    const maxScroll = this.getMaxPortalScroll();
    this.rawProgress = maxScroll <= 0 ? 0 : Math.max(0, Math.min(1, window.scrollY / maxScroll));
  }

  private ensureLoopRunning(): void {
    if (this.loopRafId === null) {
      this.lastTickTime = performance.now();
      this.loopRafId = requestAnimationFrame(this.loopTick);
    }
  }

  private readonly loopTick = (now: number): void => {
    this.loopRafId = null;
    const dt = Math.min(0.05, Math.max(0.004, (now - this.lastTickTime) / 1000));
    this.lastTickTime = now;

    // Smooth wheel glide with exponential damping (tau = 0.095s)
    if (this.wheelGlideActive) {
      const currentY = window.scrollY;
      const diff = this.targetScrollY - currentY;
      if (Math.abs(diff) < 0.6) {
        window.scrollTo(0, Math.round(this.targetScrollY));
        this.wheelGlideActive = false;
      } else {
        const step = diff * (1 - Math.exp(-dt / 0.095));
        window.scrollTo(0, currentY + step);
      }
      this.updateRawProgress();
    }

    // Damped portal progress (tau = 0.075s) synced to UI layers
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this.dampedProgress = this.rawProgress;
    } else {
      const k = 1 - Math.exp(-dt / 0.075);
      this.dampedProgress += (this.rawProgress - this.dampedProgress) * k;
      if (Math.abs(this.rawProgress - this.dampedProgress) < 0.0004) {
        this.dampedProgress = this.rawProgress;
      }
    }

    this.portfolio.setPortalProgress(this.dampedProgress);

    if (this.wheelGlideActive || Math.abs(this.rawProgress - this.dampedProgress) > 0.0004) {
      this.loopRafId = requestAnimationFrame(this.loopTick);
    }
  };

  private getMaxPortalScroll(): number {
    return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }

  private clearSnapTimers(): void {
    if (this.scrollSnapTimer !== null) {
      clearTimeout(this.scrollSnapTimer);
      this.scrollSnapTimer = null;
    }
    if (this.resizeSnapTimer !== null) {
      clearTimeout(this.resizeSnapTimer);
      this.resizeSnapTimer = null;
    }
  }

  private scheduleScrollSnap(delayMs: number): void {
    if (this.portfolio.isModalOpen()) return;
    if (this.scrollSnapTimer !== null) {
      clearTimeout(this.scrollSnapTimer);
    }
    this.scrollSnapTimer = setTimeout(() => {
      this.scrollSnapTimer = null;
      this.snapPortalByThreshold();
    }, delayMs);
  }

  private snapPortalByThreshold(): void {
    if (this.portfolio.isModalOpen() || this.smoothScrollRaf !== null) return;
    const progress = this.rawProgress;
    if (progress <= 0.015 || progress >= 0.985) return;

    this.wheelGlideActive = false;
    const maxScroll = this.getMaxPortalScroll();
    if (progress >= App.PORTAL_SNAP_THRESHOLD) {
      const remaining = 1 - progress;
      const duration = Math.max(420, Math.round(remaining * 950));
      this.animateScrollTo(maxScroll, duration);
    } else {
      const duration = Math.max(420, Math.round(progress * 950));
      this.animateScrollTo(0, duration);
    }
  }

  private animateScrollTo(targetY: number, durationMs: number): void {
    if (this.smoothScrollRaf !== null) {
      cancelAnimationFrame(this.smoothScrollRaf);
      this.smoothScrollRaf = null;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      window.scrollTo(0, targetY);
      this.targetScrollY = targetY;
      this.syncLayoutAndProgress(true);
      return;
    }

    const startY = window.scrollY;
    const distance = targetY - startY;
    if (Math.abs(distance) < 2) {
      this.syncLayoutAndProgress(false);
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Quartic ease-in-out for viscous ink swell and calm landing
      const eased = t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
      const nextY = Math.round(startY + distance * eased);
      window.scrollTo(0, nextY);
      this.targetScrollY = nextY;
      this.updateRawProgress();
      this.ensureLoopRunning();

      if (t < 1) {
        this.smoothScrollRaf = requestAnimationFrame(tick);
      } else {
        this.smoothScrollRaf = null;
      }
    };

    this.smoothScrollRaf = requestAnimationFrame(tick);
  }
}

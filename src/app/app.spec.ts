import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { PortfolioService } from './core/portfolio.service';

describe('App', () => {
  beforeEach(async () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }),
    });

    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the Hero intro headline and reserved project slots', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('OLÁ, ME CHAMO');
    expect(compiled.querySelector('.ember-word')?.textContent?.trim()).toBe('VICTOR MALDINÊS');
    expect(compiled.querySelectorAll('.project-slot').length).toBe(5);
  });

  it('should clamp project index at start and end boundaries without wrapping', () => {
    const service = TestBed.inject(PortfolioService);
    service.setActiveProjectIndex(99);
    expect(service.activeProjectIndex()).toBe(4);
    expect(service.isLastProject()).toBe(true);

    service.setActiveProjectIndex(-5);
    expect(service.activeProjectIndex()).toBe(0);
    expect(service.isFirstProject()).toBe(true);
  });

  it('should open and close the Kinox project inspection modal', async () => {
    const fixture = TestBed.createComponent(App);
    const service = TestBed.inject(PortfolioService);
    const kinox = service.projects()[0];

    service.openProjectDetail(kinox);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const dialog = compiled.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain('WEB ADMINISTRATIVO');
    expect(dialog?.textContent).toContain('KINOX');
    expect(dialog?.querySelector('a[href="https://kinoxwebadministrativo.onrender.com/"]')).toBeTruthy();

    service.closeProjectDetail();
    await fixture.whenStable();
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
  });

  it('should open the glare lightbox when clicking a modal figure and close only the lightbox on Escape', async () => {
    const fixture = TestBed.createComponent(App);
    const service = TestBed.inject(PortfolioService);
    service.openProjectDetail(service.projects()[0]);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const figBtn = compiled.querySelector('.spread-trigger') as HTMLButtonElement | null;
    expect(figBtn).toBeTruthy();
    figBtn?.click();
    await fixture.whenStable();

    expect(compiled.querySelectorAll('[role="dialog"]').length).toBe(2);
    expect(compiled.querySelector('.glare-card')).toBeTruthy();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    // Lightbox closed, parent project modal remains open
    expect(compiled.querySelectorAll('[role="dialog"]').length).toBe(1);
    expect(compiled.querySelector('.glare-card')).toBeNull();
  });
});

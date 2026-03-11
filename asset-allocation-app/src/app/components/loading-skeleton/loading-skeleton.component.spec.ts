import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LoadingSkeletonComponent } from './loading-skeleton.component';

describe('LoadingSkeletonComponent', () => {
  let component: LoadingSkeletonComponent;
  let fixture: ComponentFixture<LoadingSkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingSkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingSkeletonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have role="status" on the wrapper', () => {
    const el = fixture.debugElement.query(By.css('[role="status"]'));
    expect(el).toBeTruthy();
  });

  it('should have aria-label "Loading allocation data"', () => {
    const el = fixture.debugElement.query(By.css('[role="status"]'));
    expect(el.nativeElement.getAttribute('aria-label')).toBe('Loading allocation data');
  });

  it('should render the chart skeleton element', () => {
    const chart = fixture.debugElement.query(By.css('.skeleton-chart'));
    expect(chart).toBeTruthy();
  });

  it('should render at least one legend item', () => {
    const items = fixture.debugElement.queryAll(By.css('.skeleton-legend-item'));
    expect(items.length).toBeGreaterThan(0);
  });

  it('should contain an sr-only text for screen readers', () => {
    const srOnly = fixture.debugElement.query(By.css('.sr-only'));
    expect(srOnly).toBeTruthy();
    expect(srOnly.nativeElement.textContent).toContain('Loading');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ErrorStateComponent } from './error-state.component';

describe('ErrorStateComponent', () => {
  let component: ErrorStateComponent;
  let fixture: ComponentFixture<ErrorStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorStateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the default error message', () => {
    const msg = fixture.debugElement.query(By.css('.error-message'));
    expect(msg.nativeElement.textContent).toContain('unexpected error');
  });

  it('should display a custom message when provided', () => {
    component.message = 'Custom error text';
    fixture.detectChanges();
    const msg = fixture.debugElement.query(By.css('.error-message'));
    expect(msg.nativeElement.textContent).toContain('Custom error text');
  });

  it('should have role="alert" on the container', () => {
    const container = fixture.debugElement.query(By.css('[role="alert"]'));
    expect(container).toBeTruthy();
  });

  it('should render a retry button', () => {
    const btn = fixture.debugElement.query(By.css('.retry-btn'));
    expect(btn).toBeTruthy();
  });

  it('should emit retry event when button is clicked', () => {
    let emitted = false;
    component.retry.subscribe(() => (emitted = true));
    const btn = fixture.debugElement.query(By.css('.retry-btn'));
    btn.nativeElement.click();
    expect(emitted).toBeTrue();
  });

  it('should call onRetry() which emits the retry output', () => {
    const spy = jasmine.createSpy('retrySpy');
    component.retry.subscribe(spy);
    component.onRetry();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

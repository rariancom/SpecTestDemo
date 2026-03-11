import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AllocationTableComponent } from './allocation-table.component';
import { AllocationSnapshot } from '../../models/allocation.models';

const mockSnapshot: AllocationSnapshot = {
  portfolioId: 'PORT-001',
  valuationDate: '2025-03-31',
  baseCurrency: 'USD',
  totalValue: '1250000.00',
  segments: [
    { assetClass: 'Equities',           value: '562500.00', percentage: '45.0000' },
    { assetClass: 'Fixed Income',       value: '312500.00', percentage: '25.0000' },
    { assetClass: 'Cash & Equivalents', value: '125000.00', percentage: '10.0000' },
    { assetClass: 'Real Estate',        value: '187500.00', percentage: '15.0000' },
    { assetClass: 'Alternatives',       value: '62500.00',  percentage: '5.0000'  },
  ],
};

describe('AllocationTableComponent', () => {
  let component: AllocationTableComponent;
  let fixture: ComponentFixture<AllocationTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllocationTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AllocationTableComponent);
    component = fixture.componentInstance;
    component.snapshot = mockSnapshot;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a table element', () => {
    const table = fixture.debugElement.query(By.css('table'));
    expect(table).toBeTruthy();
  });

  it('should render a row for each segment', () => {
    const rows = fixture.debugElement.queryAll(By.css('tbody tr'));
    expect(rows.length).toBe(mockSnapshot.segments.length);
  });

  it('should render the asset class name in each row', () => {
    const firstCell = fixture.debugElement.query(By.css('tbody tr:first-child td'));
    expect(firstCell.nativeElement.textContent).toContain('Equities');
  });

  it('should render a caption with portfolioId', () => {
    const caption = fixture.debugElement.query(By.css('caption'));
    expect(caption.nativeElement.textContent).toContain('PORT-001');
  });

  it('should render a caption with valuation date', () => {
    const caption = fixture.debugElement.query(By.css('caption'));
    expect(caption.nativeElement.textContent).toContain('2025-03-31');
  });

  it('should render table headers: Asset Class, Value, Percentage', () => {
    const headers = fixture.debugElement.queryAll(By.css('thead th'));
    const texts = headers.map((h: { nativeElement: HTMLElement }) => h.nativeElement.textContent?.trim() ?? '');
    expect(texts).toContain('Asset Class');
    expect(texts).toContain('Percentage');
  });

  it('should render a tfoot with Total row', () => {
    const tfoot = fixture.debugElement.query(By.css('tfoot'));
    expect(tfoot).toBeTruthy();
    expect(tfoot.nativeElement.textContent).toContain('Total');
  });

  it('formatValue should return formatted currency string', () => {
    expect(component.formatValue('1250000.00')).toBe('$1,250,000.00');
  });

  it('formatPercentage should return percentage with 2 decimal places', () => {
    expect(component.formatPercentage('45.0000')).toBe('45.00%');
  });

  it('table should be inside a visually-hidden container', () => {
    const srOnly = fixture.debugElement.query(By.css('.sr-only'));
    expect(srOnly).toBeTruthy();
    const table = srOnly.query(By.css('table'));
    expect(table).toBeTruthy();
  });
});

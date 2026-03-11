import Decimal from 'decimal.js';
import {
  formatCurrency,
  sumPercentages,
  isSumValid,
  groupSmallSegments,
  getChartColors,
} from './allocation.utils';
import { AllocationSegment } from '../models/allocation.models';

// ── Helper factory ────────────────────────────────────────────────────
function seg(assetClass: string, value: string, percentage: string): AllocationSegment {
  return { assetClass, value, percentage };
}

describe('formatCurrency', () => {
  it('formats USD values correctly', () => {
    const result = formatCurrency('1250000.00', 'USD');
    expect(result).toBe('$1,250,000.00');
  });

  it('formats zero correctly', () => {
    expect(formatCurrency('0', 'USD')).toBe('$0.00');
  });

  it('formats fractional values', () => {
    expect(formatCurrency('0.5', 'USD')).toBe('$0.50');
  });

  it('rounds to 2 decimal places', () => {
    const result = formatCurrency('1234.5678', 'USD');
    expect(result).toBe('$1,234.57');
  });

  it('handles GBP currency symbol', () => {
    const result = formatCurrency('500.00', 'GBP');
    expect(result).toContain('500.00');
  });

  it('formats large numbers with commas', () => {
    const result = formatCurrency('1000000000.00', 'USD');
    expect(result).toBe('$1,000,000,000.00');
  });
});

describe('sumPercentages', () => {
  it('sums five segments to 100', () => {
    const segments: AllocationSegment[] = [
      seg('Equities', '562500', '45.0000'),
      seg('Fixed Income', '312500', '25.0000'),
      seg('Cash & Equivalents', '125000', '10.0000'),
      seg('Real Estate', '187500', '15.0000'),
      seg('Alternatives', '62500', '5.0000'),
    ];
    const sum = sumPercentages(segments);
    expect(sum.equals(new Decimal(100))).toBeTrue();
  });

  it('returns 0 for empty array', () => {
    expect(sumPercentages([]).equals(0)).toBeTrue();
  });

  it('handles a single segment', () => {
    const result = sumPercentages([seg('Equities', '1000', '100')]);
    expect(result.equals(100)).toBeTrue();
  });

  it('handles decimal percentages correctly', () => {
    const segments: AllocationSegment[] = [
      seg('A', '1', '33.3333'),
      seg('B', '1', '33.3333'),
      seg('C', '1', '33.3334'),
    ];
    const sum = sumPercentages(segments);
    expect(sum.equals(new Decimal('100.0000'))).toBeTrue();
  });

  it('sums small fractional percentages', () => {
    const segments = [
      seg('A', '1', '0.0100'),
      seg('B', '1', '0.0050'),
    ];
    const result = sumPercentages(segments);
    expect(result.equals(new Decimal('0.0150'))).toBeTrue();
  });
});

describe('isSumValid', () => {
  it('returns true for exactly 100', () => {
    expect(isSumValid(new Decimal(100))).toBeTrue();
  });

  it('returns true for 100.005 (within ±0.01)', () => {
    expect(isSumValid(new Decimal('100.005'))).toBeTrue();
  });

  it('returns true for 99.995 (within ±0.01)', () => {
    expect(isSumValid(new Decimal('99.995'))).toBeTrue();
  });

  it('returns false for 99.98 (outside ±0.01)', () => {
    expect(isSumValid(new Decimal('99.98'))).toBeFalse();
  });

  it('returns false for 100.02 (outside ±0.01)', () => {
    expect(isSumValid(new Decimal('100.02'))).toBeFalse();
  });

  it('returns false for 0', () => {
    expect(isSumValid(new Decimal(0))).toBeFalse();
  });

  it('returns false for 200', () => {
    expect(isSumValid(new Decimal(200))).toBeFalse();
  });

  it('returns true for 100.01 (boundary)', () => {
    expect(isSumValid(new Decimal('100.01'))).toBeTrue();
  });

  it('returns false for 100.011 (just outside boundary)', () => {
    expect(isSumValid(new Decimal('100.011'))).toBeFalse();
  });
});

describe('groupSmallSegments', () => {
  it('returns unchanged array when below maxSegments', () => {
    const segments = [
      seg('A', '500', '50'),
      seg('B', '300', '30'),
      seg('C', '200', '20'),
    ];
    const result = groupSmallSegments(segments, 8);
    expect(result.length).toBe(3);
  });

  it('returns unchanged array when equal to maxSegments', () => {
    const segments: AllocationSegment[] = Array.from({ length: 8 }, (_, i) =>
      seg(`Class${i}`, '100', '12.5')
    );
    const result = groupSmallSegments(segments, 8);
    expect(result.length).toBe(8);
  });

  it('groups extras into Other when above maxSegments', () => {
    const segments: AllocationSegment[] = [
      seg('A', '400', '40'),
      seg('B', '300', '30'),
      seg('C', '150', '15'),
      seg('D', '80', '8'),
      seg('E', '50', '5'),
      seg('F', '20', '2'),
    ];
    const result = groupSmallSegments(segments, 5);
    expect(result.length).toBe(5);
    const other = result.find((s) => s.assetClass === 'Other');
    expect(other).toBeTruthy();
  });

  it('Other segment contains children of grouped segments', () => {
    const segments: AllocationSegment[] = [
      seg('A', '400', '40'),
      seg('B', '300', '30'),
      seg('C', '150', '15'),
      seg('D', '80', '8'),
      seg('E', '50', '5'),
      seg('F', '20', '2'),
    ];
    const result = groupSmallSegments(segments, 5);
    const other = result.find((s) => s.assetClass === 'Other');
    expect(other?.children?.length).toBeGreaterThan(0);
  });

  it('Other percentage equals sum of grouped percentages', () => {
    const segments: AllocationSegment[] = [
      seg('A', '400', '40'),
      seg('B', '300', '30'),
      seg('C', '150', '15'),
      seg('D', '80', '8'),
      seg('E', '50', '5'),
      seg('F', '20', '2'),
    ];
    const result = groupSmallSegments(segments, 5);
    const other = result.find((s) => s.assetClass === 'Other');
    // D(8) + E(5) + F(2) = 15 — but actually the 4 smallest after keeping 4 biggest + 1 Other slot
    // keep 4 = A(40), B(30), C(15), D(8) → other = E(5)+F(2) = 7
    expect(other).toBeTruthy();
    expect(parseFloat(other!.percentage)).toBeCloseTo(7, 3);
  });

  it('keeps the largest segments', () => {
    const segments: AllocationSegment[] = [
      seg('Small', '10', '1'),
      seg('Big', '500', '50'),
      seg('Medium', '200', '20'),
      seg('Tiny', '5', '0.5'),
      seg('Large', '285', '28.5'),
    ];
    const result = groupSmallSegments(segments, 3);
    const labels = result.map((s) => s.assetClass);
    expect(labels).toContain('Big');
    expect(labels).toContain('Large');
    expect(labels).toContain('Other');
  });

  it('uses default maxSegments of 8', () => {
    const segments: AllocationSegment[] = Array.from({ length: 10 }, (_, i) =>
      seg(`Class${i}`, '100', '10')
    );
    const result = groupSmallSegments(segments);
    expect(result.length).toBe(8);
  });
});

describe('getChartColors', () => {
  it('returns correct count of colors', () => {
    expect(getChartColors(5).length).toBe(5);
  });

  it('returns empty array for count 0', () => {
    expect(getChartColors(0).length).toBe(0);
  });

  it('cycles colors when count exceeds palette size', () => {
    const colors = getChartColors(12);
    expect(colors.length).toBe(12);
    // Color at index 10 should equal color at index 0 (palette has 10 entries)
    expect(colors[10]).toBe(colors[0]);
  });

  it('returns hex color strings', () => {
    const colors = getChartColors(3);
    colors.forEach((c) => {
      expect(c).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  it('returns unique colors for first N items within palette size', () => {
    const colors = getChartColors(5);
    const unique = new Set(colors);
    expect(unique.size).toBe(5);
  });
});

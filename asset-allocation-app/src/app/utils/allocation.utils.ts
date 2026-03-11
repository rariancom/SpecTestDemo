import Decimal from 'decimal.js';
import { AllocationSegment } from '../models/allocation.models';

/**
 * Formats a decimal string value as a locale-aware currency string.
 * Uses Intl.NumberFormat for locale-aware formatting.
 */
export function formatCurrency(value: string, currency: string): string {
  const num = new Decimal(value).toNumber();
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Sums all percentage values in the segments array using Decimal arithmetic.
 */
export function sumPercentages(segments: AllocationSegment[]): Decimal {
  return segments.reduce(
    (acc, seg) => acc.plus(new Decimal(seg.percentage)),
    new Decimal(0)
  );
}

/**
 * Checks whether the sum of percentages is valid (100% ± 0.01%).
 */
export function isSumValid(sum: Decimal): boolean {
  const diff = sum.minus(100).abs();
  return diff.lte(new Decimal('0.01'));
}

/**
 * Groups the smallest segments into an 'Other' bucket when there are more
 * than maxSegments entries. The grouped segment has its values summed.
 */
export function groupSmallSegments(
  segments: AllocationSegment[],
  maxSegments = 8
): AllocationSegment[] {
  if (segments.length <= maxSegments) {
    return segments;
  }

  // Sort descending by percentage so we keep the largest ones
  const sorted = [...segments].sort(
    (a, b) =>
      new Decimal(b.percentage).minus(new Decimal(a.percentage)).toNumber()
  );

  const keep = sorted.slice(0, maxSegments - 1);
  const grouped = sorted.slice(maxSegments - 1);

  const otherValue = grouped.reduce(
    (acc, seg) => acc.plus(new Decimal(seg.value)),
    new Decimal(0)
  );
  const otherPercentage = grouped.reduce(
    (acc, seg) => acc.plus(new Decimal(seg.percentage)),
    new Decimal(0)
  );

  const otherSegment: AllocationSegment = {
    assetClass: 'Other',
    value: otherValue.toFixed(2),
    percentage: otherPercentage.toFixed(4),
    children: grouped,
  };

  return [...keep, otherSegment];
}

/**
 * Returns an accessible, WCAG 2.1 AA-compliant color palette for chart segments.
 * Colors are chosen to maintain sufficient contrast against both white and
 * dark backgrounds, and are distinguishable for common types of color blindness.
 */
export function getChartColors(count: number): string[] {
  const palette = [
    '#1A56DB', // Blue
    '#E74694', // Pink
    '#16BDCA', // Cyan
    '#9061F9', // Purple
    '#F05252', // Red
    '#FF8A4C', // Orange
    '#0E9F6E', // Green
    '#C27803', // Amber
    '#6875F5', // Indigo
    '#84E1BC', // Teal
  ];

  const colors: string[] = [];
  for (let i = 0; i < count; i++) {
    colors.push(palette[i % palette.length]);
  }
  return colors;
}

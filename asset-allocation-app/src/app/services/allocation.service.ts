import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { AllocationSnapshot, Portfolio } from '../models/allocation.models';

@Injectable({ providedIn: 'root' })
export class AllocationService {
  getMockSnapshot(): AllocationSnapshot {
    return {
      portfolioId: 'PORT-001',
      valuationDate: '2025-03-31',
      baseCurrency: 'USD',
      totalValue: '1250000.00',
      segments: [
        {
          assetClass: 'Equities',
          value: '562500.00',
          percentage: '45.0000',
        },
        {
          assetClass: 'Fixed Income',
          value: '312500.00',
          percentage: '25.0000',
        },
        {
          assetClass: 'Cash & Equivalents',
          value: '125000.00',
          percentage: '10.0000',
        },
        {
          assetClass: 'Real Estate',
          value: '187500.00',
          percentage: '15.0000',
        },
        {
          assetClass: 'Alternatives',
          value: '62500.00',
          percentage: '5.0000',
        },
      ],
    };
  }

  getSnapshot(
    portfolioId: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _date?: string
  ): Observable<AllocationSnapshot> {
    const snapshot = this.getMockSnapshot();
    return of({ ...snapshot, portfolioId }).pipe(delay(500));
  }

  getPortfolio(portfolioId: string): Observable<Portfolio> {
    return of({
      portfolioId,
      clientId: 'CLIENT-001',
      baseCurrency: 'USD',
      name: 'Balanced Growth Portfolio',
    }).pipe(delay(200));
  }
}

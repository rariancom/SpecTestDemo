import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AllocationService } from '../../services/allocation.service';
import { AuditLogService } from '../../services/audit-log.service';
import { AllocationSnapshot } from '../../models/allocation.models';
import { LoadingSkeletonComponent } from '../loading-skeleton/loading-skeleton.component';
import { ErrorStateComponent } from '../error-state/error-state.component';
import { AllocationTableComponent } from '../allocation-table/allocation-table.component';
import { AssetAllocationChartComponent } from './asset-allocation-chart.component';

type ViewState = 'loading' | 'error' | 'data';

@Component({
  selector: 'app-asset-allocation-container',
  standalone: true,
  imports: [
    CommonModule,
    LoadingSkeletonComponent,
    ErrorStateComponent,
    AllocationTableComponent,
    AssetAllocationChartComponent,
  ],
  templateUrl: './asset-allocation-container.component.html',
  styleUrl: './asset-allocation-chart.component.scss',
})
export class AssetAllocationContainerComponent implements OnInit, OnDestroy {
  viewState: ViewState = 'loading';
  snapshot: AllocationSnapshot | null = null;
  errorMessage = 'Unable to load portfolio data. Please try again.';

  private readonly portfolioId = 'PORT-001';
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly allocationService: AllocationService,
    private readonly auditLog: AuditLogService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.viewState = 'loading';
    this.snapshot = null;

    this.allocationService
      .getSnapshot(this.portfolioId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.snapshot = data;
          this.viewState = 'data';
          this.cdr.detectChanges();
          this.auditLog.logEvent('allocation_chart_viewed', {
            portfolioId: this.portfolioId,
            valuationDate: data.valuationDate,
          });
        },
        error: () => {
          this.viewState = 'error';
          this.cdr.detectChanges();
          this.auditLog.logEvent('allocation_chart_load_failed', {
            portfolioId: this.portfolioId,
          });
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

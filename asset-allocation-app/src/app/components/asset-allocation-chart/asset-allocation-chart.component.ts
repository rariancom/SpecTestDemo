import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Chart,
  DoughnutController,
  ArcElement,
  Tooltip,
  Legend,
  type ChartConfiguration,
  type TooltipItem,
} from 'chart.js';

import { AllocationSnapshot } from '../../models/allocation.models';
import {
  formatCurrency,
  getChartColors,
  groupSmallSegments,
  isSumValid,
  sumPercentages,
} from '../../utils/allocation.utils';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

@Component({
  selector: 'app-asset-allocation-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './asset-allocation-chart.component.html',
  styleUrl: './asset-allocation-chart.component.scss',
})
export class AssetAllocationChartComponent
  implements AfterViewInit, OnChanges, OnDestroy
{
  @Input({ required: true }) snapshot!: AllocationSnapshot;
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

  private chart: Chart<'doughnut'> | null = null;

  get displaySegments() {
    return groupSmallSegments(this.snapshot.segments);
  }

  get isPercentageValid(): boolean {
    return isSumValid(sumPercentages(this.snapshot.segments));
  }

  get formattedTotal(): string {
    return formatCurrency(this.snapshot.totalValue, this.snapshot.baseCurrency);
  }

  get formattedDate(): string {
    return new Date(this.snapshot.valuationDate + 'T00:00:00').toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  ngAfterViewInit(): void {
    this.buildChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['snapshot'] && !changes['snapshot'].isFirstChange()) {
      this.destroyChart();
      this.buildChart();
    }
  }

  ngOnDestroy(): void {
    this.destroyChart();
  }

  /** Active segment index for keyboard navigation (-1 means none active). */
  private activeIndex = -1;

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.chart) return;
    const total = this.displaySegments.length;
    if (total === 0) return;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex = (this.activeIndex + 1) % total;
      this.highlightSegment(this.activeIndex);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex = (this.activeIndex - 1 + total) % total;
      this.highlightSegment(this.activeIndex);
    } else if (event.key === 'Escape') {
      this.activeIndex = -1;
      this.chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
      this.chart.update();
    }
  }

  private highlightSegment(index: number): void {
    if (!this.chart) return;
    const meta = this.chart.getDatasetMeta(0);
    const element = meta.data[index];
    if (element) {
      this.chart.tooltip?.setActiveElements(
        [{ datasetIndex: 0, index }],
        { x: element.x, y: element.y }
      );
      this.chart.update();
    }
  }

  private buildChart(): void {
    if (!this.chartCanvas?.nativeElement) return;
    const canvas = this.chartCanvas.nativeElement;
    const segments = this.displaySegments;
    const colors = getChartColors(segments.length);
    const currency = this.snapshot.baseCurrency;

    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels: segments.map((s) => s.assetClass),
        datasets: [
          {
            data: segments.map((s) => parseFloat(s.percentage)),
            backgroundColor: colors,
            borderColor: '#ffffff',
            borderWidth: 2,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        cutout: '62%',
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              padding: 16,
              usePointStyle: true,
              pointStyleWidth: 14,
              font: { size: 13 },
              color: '#374151',
            },
          },
          tooltip: {
            callbacks: {
              title: (items: TooltipItem<'doughnut'>[]) => {
                return items[0]?.label ?? '';
              },
              label: (item: TooltipItem<'doughnut'>) => {
                const seg = segments[item.dataIndex];
                const pct = parseFloat(seg.percentage).toFixed(2);
                const val = formatCurrency(seg.value, currency);
                const date = this.formattedDate;
                return [
                  `  ${pct}%`,
                  `  ${val}`,
                  `  As of ${date}`,
                ];
              },
            },
          },
        },
        animation: {
          animateRotate: true,
          animateScale: false,
        },
      },
    };

    this.chart = new Chart<'doughnut'>(canvas, config);
  }

  private destroyChart(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }
}

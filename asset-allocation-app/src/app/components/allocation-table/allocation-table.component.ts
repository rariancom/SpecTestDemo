import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AllocationSnapshot } from '../../models/allocation.models';
import { formatCurrency } from '../../utils/allocation.utils';

@Component({
  selector: 'app-allocation-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './allocation-table.component.html',
  styleUrl: './allocation-table.component.scss',
})
export class AllocationTableComponent {
  @Input({ required: true }) snapshot!: AllocationSnapshot;

  formatValue(value: string): string {
    return formatCurrency(value, this.snapshot.baseCurrency);
  }

  formatPercentage(percentage: string): string {
    return `${parseFloat(percentage).toFixed(2)}%`;
  }
}

export type AssetClass =
  | 'Equities'
  | 'Fixed Income'
  | 'Cash & Equivalents'
  | 'Real Estate'
  | 'Alternatives';

export interface AllocationSegment {
  assetClass: AssetClass | string;
  value: string; // Decimal string
  percentage: string; // Decimal string
  children?: AllocationSegment[];
}

export interface AllocationSnapshot {
  portfolioId: string;
  valuationDate: string; // ISO date
  segments: AllocationSegment[];
  totalValue: string; // Decimal string
  baseCurrency: string; // ISO 4217
}

export interface Portfolio {
  portfolioId: string;
  clientId: string;
  baseCurrency: string;
  name: string;
}

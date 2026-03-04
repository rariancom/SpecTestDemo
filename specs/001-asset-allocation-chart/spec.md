# Feature Specification: Display Asset Allocation Chart

**Feature Branch**: `001-asset-allocation-chart`  
**Created**: 2026-03-04  
**Status**: Draft  
**Azure Boards Work Item**: `AB#1` — User Story: Display Asset Allocation Chart for Client Portfolio  
**Input**: Financial client reporting — show a client's portfolio asset allocation as an interactive chart with drill-down capability.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Portfolio Asset Allocation Overview (Priority: P1)

A wealth manager or client logs into the reporting portal and navigates to the portfolio overview page. They see an interactive donut/pie chart showing how the client's total portfolio is allocated across major asset classes (Equities, Fixed Income, Cash & Equivalents, Real Estate, Alternatives). Each segment is labeled with the asset class name, percentage, and monetary value (in client's base currency). The valuation date is prominently displayed.

**Why this priority**: This is the core deliverable — the primary purpose of the screen. Without it nothing else matters. Regulatory requirement: clients must be able to see their asset allocation on demand (MiFID II suitability).

**Independent Test**: Can be fully tested by loading the page with a mocked data payload and asserting chart segments render with correct labels, values, and that percentages sum to 100%.

**Acceptance Scenarios**:

1. **Given** a client portfolio with 5 asset classes, **When** the page loads, **Then** a donut chart displays 5 segments, each labeled with asset class name, percentage (e.g., "45.2%"), and value (e.g., "€ 452,000"), with a total portfolio value shown in the chart center.
2. **Given** the chart has loaded, **When** a user hovers over a segment, **Then** a tooltip shows: asset class name, absolute value (formatted with thousands separator), percentage of total, and valuation date.
3. **Given** the portfolio data is loading, **When** the data fetch is in progress, **Then** a skeleton/loading state replaces the chart area — no partial data is shown.
4. **Given** the API returns an error, **When** the chart cannot load, **Then** a clear error message is shown with a retry button — no blank screen.
5. **Given** the chart has rendered, **When** viewed on a screen reader, **Then** each segment announces its asset class, value, and percentage; a data table is present as an accessible fallback.

---

### User Story 2 — Drill Down into an Asset Class (Priority: P2)

A client clicks on the "Equities" segment of the allocation chart. The view transitions to show a breakdown of that asset class — e.g., sub-categories like Domestic Equities, International Equities, Emerging Markets. A breadcrumb trail shows: "All Assets > Equities". A back button returns to the top-level view.

**Why this priority**: Regulatory expectation of transparency — clients should be able to understand what comprises their allocation, not just a top-level number.

**Independent Test**: Can be tested by simulating a click on a segment and asserting the child breakdown chart renders with correct sub-allocation data and breadcrumb navigation.

**Acceptance Scenarios**:

1. **Given** the top-level chart is displayed, **When** the user clicks the "Equities" segment, **Then** the chart updates to show Equities sub-allocation, and the breadcrumb reads "All Assets > Equities".
2. **Given** the drill-down view is active, **When** the user clicks the "Back" button or the "All Assets" breadcrumb, **Then** the chart returns to the top-level allocation view.
3. **Given** an asset class has no sub-categories, **When** the user clicks that segment, **Then** a message is shown: "No further breakdown available for [Asset Class Name]."

---

### User Story 3 — Switch Valuation Date (Priority: P3)

A client can select a different valuation date from a date picker (showing month-end dates for the past 12 months) to view their historical asset allocation at that point in time. The chart updates to reflect the selected date, which is displayed prominently. The current date's data is always the default.

**Why this priority**: Historical views are important for client engagement and regulatory transparency but are secondary to seeing the current allocation.

**Independent Test**: Can be tested by selecting a past date and asserting the chart data, title date, and tooltip dates all update consistently.

**Acceptance Scenarios**:

1. **Given** the chart is displaying current data, **When** the user selects a date 3 months in the past, **Then** the chart reloads with data for that date and the valuation date label updates.
2. **Given** a historical date is selected, **When** the data for that date is unavailable, **Then** the nearest available date is shown with a notice: "Data shown for [actual date] — requested date not available."

---

### Edge Cases

- What happens when all assets are in a single class (100% allocation)? → Chart shows single segment; no empty segments.
- How does the system handle allocation values that don't sum to 100% (e.g., data error)? → Show a warning banner: "Allocation data may be incomplete — total: X%". Chart still renders.
- What if the portfolio has > 10 asset classes? → Smallest classes are grouped into "Other" until max 8 segments are shown; "Other" is expandable.
- What if the monetary value is 0 for an asset class? → Segment is hidden from chart; shown in the data table with 0% and €0.
- Currency formatting for very large values (e.g., €10,000,000)? → Use locale-aware formatting: "€ 10,000,000" — never scientific notation.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a donut chart showing portfolio asset allocation with at minimum: asset class name, percentage, and monetary value per segment.
- **FR-002**: System MUST display the valuation date prominently on the chart view.
- **FR-003**: System MUST show the total portfolio value in the chart center.
- **FR-004**: System MUST provide a tooltip on segment hover with detailed breakdown.
- **FR-005**: System MUST provide a data table as an accessible fallback to the chart.
- **FR-006**: System MUST support drill-down into asset class sub-categories.
- **FR-007**: System MUST support date selection to view historical allocations (last 12 month-ends).
- **FR-008**: System MUST show a loading skeleton during data fetch.
- **FR-009**: System MUST show an error state with retry on API failure.
- **FR-010**: System MUST group allocations beyond 8 segments into "Other".
- **FR-011**: System MUST use `Decimal.js` for all percentage/value calculations — no floating-point.
- **FR-012**: System MUST log all user interactions (segment clicks, date changes) for audit trail (no PII, only interaction events + timestamp).

### Key Entities

- **Portfolio**: Represents a client's investment portfolio. Key attributes: `portfolioId`, `clientId`, `baseCurrency` (ISO 4217), `valuationDate`.
- **AllocationSegment**: One slice of the allocation. Attributes: `assetClass` (enum), `value` (Decimal), `percentage` (Decimal), `children` (AllocationSegment[]).
- **AllocationSnapshot**: The full allocation at a point in time. Attributes: `portfolioId`, `valuationDate`, `segments` (AllocationSegment[]), `totalValue` (Decimal).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Chart renders within 500ms of receiving API data on a standard broadband connection.
- **SC-002**: Percentage values across all segments sum to 100% (±0.01% tolerance); warning shown if not.
- **SC-003**: All WCAG 2.1 AA automated checks pass (axe-core) — zero accessibility violations.
- **SC-004**: Unit test coverage ≥ 90% for all allocation calculation utilities.
- **SC-005**: Drill-down navigation works within 2 interactions for any sub-category.
- **SC-006**: Error state is shown within 3 seconds of a failed API call; retry succeeds within 5 seconds on reconnection.
- **SC-007**: Works correctly on Chrome, Firefox, Safari (latest 2 versions), and mobile viewport (375px min width).

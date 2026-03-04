# SpecTestDemo Constitution
<!-- Financial Client Reporting Platform — Spec-Driven Development -->

## Core Principles

### I. Regulatory Compliance First (NON-NEGOTIABLE)
Every feature must be evaluated against applicable financial regulations (MiFID II, GDPR, SOX).
All data displayed to clients must be sourced from audited, reconciled data feeds only.
No computed value may be shown without a clear, traceable calculation path.
Audit trails are mandatory: every user action affecting data must be logged with timestamp, user identity, and data version.

### II. Type Safety & Strong Contracts
TypeScript strict mode (`"strict": true`) is mandatory across all source files.
API contracts use Zod for runtime validation — never `any` or unchecked casts.
All financial amounts use `Decimal.js` (never floating-point arithmetic).
Data models must match backend OpenAPI/JSON Schema definitions exactly.

### III. Test-First Development (NON-NEGOTIABLE)
TDD is mandatory: write failing tests before implementation.
Unit test coverage ≥ 90% for all business logic and calculation utilities.
Integration tests required for all API interactions and chart rendering.
Snapshot tests for every chart component to catch visual regressions.

### IV. Accessibility & Inclusivity
WCAG 2.1 AA compliance is the minimum standard — financial data must be accessible to all users.
All charts must include accessible text alternatives (ARIA labels, data tables as fallback).
Color is never the sole means of conveying information (pattern + color for chart segments).
Keyboard navigation must work for all interactive chart elements.

### V. Performance & Reliability
Initial page load ≤ 2 seconds on a standard broadband connection.
Chart renders must complete within 500ms of data receipt.
Graceful degradation: if data feed is unavailable, show last-known values with clear stale-data indicators.
No blocking network requests on the main thread; all data fetching is async with loading states.

### VI. Security & Data Privacy
Client portfolio data is PII — never log raw financial data to browser console or error trackers.
All API calls use short-lived JWT tokens; token refresh is silent and automatic.
Content Security Policy (CSP) headers are required; no inline scripts.
Dependency audit (`npm audit`) must pass with zero high/critical vulnerabilities before any PR merge.

## Financial Sector Constraints

### Data Integrity
- Asset values are always displayed as of a specific valuation date — date must always be visible
- Allocation percentages must sum to 100% (±0.01% tolerance for rounding); show a warning if they don't
- Currency must always be explicit (ISO 4217 code); never display bare numbers without currency context
- Historical data is immutable once published; corrections create new versioned entries

### Technology Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Charting**: Recharts (accessible, composable) or D3 for custom needs
- **State management**: Zustand (lightweight, TypeScript-native)
- **Styling**: Tailwind CSS + shadcn/ui component library
- **Testing**: Vitest + React Testing Library + Playwright (E2E)
- **API mocking**: MSW (Mock Service Worker) for development and tests

## Development Workflow

### Spec-Driven Process
1. All features begin with a `/speckit.specify` spec tied to an Azure Boards work item
2. `/speckit.clarify` must be run before `/speckit.plan` for any feature involving financial calculations
3. `/speckit.analyze` must be run after `/speckit.tasks` to verify completeness before implementation
4. PRs must reference the Azure Boards work item ID in the description (`AB#<id>`)
5. Draft PRs are created automatically by GitHub Copilot coding agent from the work item

### Quality Gates (PRs cannot merge without)
- [ ] All tests pass (unit + integration + E2E)
- [ ] TypeScript compiles with zero errors
- [ ] `npm audit` shows zero high/critical vulnerabilities
- [ ] Accessibility audit passes (axe-core)
- [ ] Work item `AB#<id>` reference present in PR description
- [ ] Spec acceptance criteria reviewed by author

## Governance
This constitution supersedes all other conventions in this repository.
Amendments require: documentation of rationale, PR review by ≥2 reviewers, and a migration plan for affected code.
All PRs and code reviews must verify compliance with these principles.
AI-generated code is subject to the same standards as human-written code — no exceptions.

**Version**: 1.0.0 | **Ratified**: 2026-03-04 | **Last Amended**: 2026-03-04

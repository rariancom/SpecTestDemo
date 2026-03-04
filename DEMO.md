# End-to-End Demo: Spec-Driven Development

**Scenario**: Financial Client Reporting — Asset Allocation Chart  
**Stack**: Azure Boards + GitHub Copilot + spec-kit

---

## Prerequisites

| Requirement | Status | Notes |
|-------------|--------|-------|
| Azure DevOps org `SpecTestDemo` | ✅ | Existing org |
| GitHub repo `rariancom/SpecTestDemo` | ✅ | Created |
| Azure Boards ↔ GitHub App connection | ⚙️ See Step 0 | One-time setup |
| GitHub Copilot subscription (Individual or Business) | Required | Needed for coding agent |
| VS Code with GitHub Copilot extension | Required | For slash commands |
| `specify` CLI | ✅ Installed | `~/.local/bin/specify` |

---

## Step 0 — One-Time Setup: Connect Azure Boards to GitHub

> **Do this once per repo.** Required before GitHub Copilot can create PRs from work items.

1. Go to: `https://dev.azure.com/SpecTestDemo` → **Project Settings** → **Boards** → **GitHub connections**
2. Click **Connect your GitHub account**
3. You'll be redirected to GitHub — authorize the **Azure Boards** GitHub App
4. Select repository: `rariancom/SpecTestDemo`
5. Click **Save**

✅ **Verify**: Open any work item → you should see the GitHub icon (🐙) in the top-right action bar.

**Official docs**: https://learn.microsoft.com/en-us/azure/devops/boards/github/connect-to-github

---

## Step 1 — Create the Azure Boards Work Item

The demo Azure DevOps work item has been pre-created. To recreate or view it:

**Work Item Title**: `Display Asset Allocation Chart for Client Portfolio`  
**Type**: User Story  
**Description** (paste this into the work item):

```
As a wealth manager or client, I want to see an interactive asset allocation donut chart 
for the selected portfolio, so that I can quickly understand how the portfolio is distributed 
across asset classes at a glance, in compliance with MiFID II suitability reporting requirements.

The chart must:
- Show allocation by asset class (Equities, Fixed Income, Cash & Equivalents, Real Estate, Alternatives)
- Display percentage AND monetary value per segment (in client base currency)
- Show the valuation date prominently
- Support segment drill-down into sub-categories
- Allow date selection for the past 12 month-ends
- Be fully accessible (WCAG 2.1 AA)
- Show loading and error states
```

**Acceptance Criteria** (paste into the Acceptance Criteria field):

```
- [ ] Donut chart renders with all asset class segments, each labeled with name, %, and € value
- [ ] Percentages sum to 100% (±0.01%); warning shown if not
- [ ] Valuation date is visible on the chart
- [ ] Tooltip on hover shows: asset class, value, percentage, valuation date
- [ ] Accessible data table fallback present (screen reader compatible)
- [ ] Clicking a segment drills down into sub-allocation; breadcrumb shows navigation path
- [ ] Date picker allows selecting any month-end in the past 12 months
- [ ] Loading skeleton shown during data fetch
- [ ] Error state with retry button shown on API failure
- [ ] All unit tests pass with ≥90% coverage on calculation utilities
- [ ] axe-core accessibility audit: zero violations
```

---

## Step 2 — Trigger GitHub Copilot from the Work Item

1. Open the work item in Azure DevOps
2. Click the **GitHub icon** (🐙) in the work item toolbar
3. Select **"Create a pull request with GitHub Copilot"**
4. In the dialog:
   - **Repository**: `rariancom/SpecTestDemo`
   - **Base branch**: `main`
   - **Special instructions** (optional):
     ```
     Use the spec at specs/001-asset-allocation-chart/spec.md as the primary guide.
     Follow the constitution at .specify/memory/constitution.md.
     Use React 18 + TypeScript + Vite + Recharts + Tailwind CSS.
     Start with the P1 user story only (overview chart, no drill-down yet).
     ```
5. Click **Create**

✅ Copilot will:
- Create branch: `copilot/display-asset-allocation-chart-for-client-portfolio` (or similar)
- Create a draft PR linked to `AB#1`
- Begin coding (5–15 minutes)

---

## Step 3 — Run the spec-kit Workflow in VS Code

While Copilot is working (or before triggering it), use the spec-kit commands in VS Code Copilot Chat to refine the spec:

> Open VS Code in `/Users/rickblokdijk/Development/SpecDriven`, start Copilot Chat (`Ctrl+Shift+I` / `Cmd+Shift+I`)

```
/speckit.constitution  Create principles focused on financial compliance, type safety, 
                       TDD, accessibility, and performance for a client reporting platform.
```

```
/speckit.specify  Display asset allocation chart for a client portfolio. Show donut chart 
                  with asset classes (Equities, Fixed Income, Cash, Real Estate, Alternatives), 
                  percentage and monetary value per segment, valuation date. Support drill-down 
                  into sub-categories and historical date selection (last 12 months). 
                  MiFID II compliant. WCAG 2.1 AA accessible.
```

```
/speckit.clarify  (Run before /speckit.plan to resolve ambiguities)
```

```
/speckit.plan  React 18 + TypeScript strict + Vite + Recharts + Tailwind CSS + shadcn/ui. 
               Zustand for state. Vitest + React Testing Library for unit tests. 
               Playwright for E2E. MSW for API mocking. Decimal.js for all financial calculations.
```

```
/speckit.tasks
```

```
/speckit.analyze  (Run after /speckit.tasks to check completeness)
```

```
/speckit.implement
```

---

## Step 4 — Review the Draft PR

1. Go to `https://github.com/rariancom/SpecTestDemo/pulls`
2. Open the draft PR created by Copilot
3. Verify:
   - PR description contains `AB#1` (auto-links to work item)
   - Branch name references the feature
   - Code matches the spec acceptance criteria
4. Run local tests: `npm install && npm test && npm run build`
5. Convert draft → regular PR when satisfied
6. Merge via GitHub

---

## Step 5 — Close the Work Item

After merge:
1. Return to the Azure DevOps work item `AB#1`
2. The merge commit and PR appear in the **Development** section
3. Change work item state to **Closed** / **Done**

---

## 🔑 Keys & Credentials Needed

| Key | Where to Get | Where Used |
|-----|-------------|-----------|
| Azure DevOps PAT (optional) | `dev.azure.com/SpecTestDemo` → User Settings → Personal Access Tokens | REST API calls for work item creation |
| GitHub token | `github.com/settings/tokens` (or `gh auth login`) | `gh` CLI for repo operations |
| GitHub Copilot subscription | `github.com/settings/copilot` | Coding agent in VS Code |
| GitHub App for Azure Boards | Auto-installed in Step 0 | Azure Boards ↔ GitHub link |

> ⚠️ **Never commit tokens or PATs to the repository.** Use environment variables or a secrets manager.

---

## 🔄 Repeating the Demo

To run the demo again with a new feature:

```bash
cd /Users/rickblokdijk/Development/SpecDriven
export PATH="/Users/rickblokdijk/.local/bin:$PATH"

# Create a new feature (auto-increments number)
./.specify/scripts/bash/create-new-feature.sh --number 2 --short-name "performance-summary" \
  "Display Performance Summary for Client Portfolio"
```

Then follow Steps 1–5 for the new work item.

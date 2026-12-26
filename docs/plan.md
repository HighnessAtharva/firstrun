# The Plan Sets What a Run May Spend

neatlogs measures every doc-test run. cfo.ai turns those costs into tier prices and a cost cap per run. FirstRun stops a run at that cap, and a neatlogs alert fires when real runs drift past it.

1. neatlogs measures 1

   **Every run's cost**

   Read from the firstrun.run traces.
2. cfo.ai plans 2

   **Prices and caps**

   18 months, 6 Scenarios.

   [Open the model](https://cfo.ai/s/_u5lbrHIl9KX_JQE)
3. FirstRun enforces 3

   **A cap per run**

   `firstrun run --tier scale`
4. neatlogs watches 4

   **An alert on drift**

   p95 run cost above the Scale cap.

## Each Tier Gets a Cap That Keeps a 70% Margin

Scroll sideways to see every column.

### How FirstRun Makes Money

- The buyer is a DevRel or docs team at a dev-tool company.
- Teams pay a monthly tier: Free $0, Team $49, Scale $299.
- Plan, no paying customers yet.

### Measured Cost per Run Against the Caps

Each bar counts published doc-test runs in a cost band.

### Cash on Hand Through April 2028

cfo.ai Scenarios with the same customers. Only the cap or the Scale price changes.

## The Guardrails Fired 3 Times in 2 Days

neatlogs alert history, read with the CLI

[Open the cfo.ai model](https://cfo.ai/s/_u5lbrHIl9KX_JQE) [drivers.csv](https://github.com/HighnessAtharva/firstrun/blob/main/business/drivers.csv) [Business plan](https://github.com/HighnessAtharva/firstrun/blob/main/business/BUSINESS_PLAN.md) [plan.json](https://firstrun.atharvashah.com/data/plan.json)

---

Source: [Plan | FirstRun](https://firstrun.atharvashah.com/plan/) by [Atharva Shah](https://atharvashah.com)

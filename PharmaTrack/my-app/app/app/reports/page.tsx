'use client';

import { useEffect, useState } from "react";

import {
  type ReorderSuggestion,
  type RestockFrequency,
  type UsageSummary,
  getFastMovingItems,
  getReorderSuggestions,
  getRestockFrequency,
  getUsageSummaryPerItem,
} from "@/lib/reports";

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [usageSummaries, setUsageSummaries] = useState<UsageSummary[]>([]);
  const [fastMoving, setFastMoving] = useState<UsageSummary[]>([]);
  const [restockFrequency, setRestockFrequency] = useState<RestockFrequency[]>(
    [],
  );
  const [reorderSuggestions, setReorderSuggestions] = useState<
    ReorderSuggestion[]
  >([]);

  useEffect(() => {
    const refresh = () => {
      const usage = getUsageSummaryPerItem();
      setUsageSummaries(usage);
      setFastMoving(getFastMovingItems(5));
      setRestockFrequency(getRestockFrequency(5));
      setReorderSuggestions(getReorderSuggestions());
      setLoading(false);
    };

    refresh();
  }, []);

  const totalItems = usageSummaries.length;
  const totalUsage = usageSummaries.reduce(
    (sum, summary) => sum + summary.totalUsage,
    0,
  );
  const itemsWithReorderSuggestion = reorderSuggestions.length;
  const itemsWithUsageData = usageSummaries.filter(
    (summary) => summary.totalUsage > 0,
  ).length;

  const renderDaysLeft = (summary: UsageSummary) => {
    if (!summary.hasEnoughData || summary.daysToStockout === null) {
      return "Insufficient data";
    }

    const rounded = Math.round(summary.daysToStockout);
    if (rounded <= 0) return "At risk now";
    if (rounded === 1) return "≈ 1 day left";
    return `≈ ${rounded} days left`;
  };

  const renderSuggestionDaysLeft = (entry: ReorderSuggestion) => {
    if (entry.daysToStockout === null) return "Insufficient data";
    const rounded = Math.round(entry.daysToStockout);
    if (rounded <= 0) return "At risk now";
    if (rounded === 1) return "≈ 1 day left";
    return `≈ ${rounded} days left`;
  };

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
          Reports
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Lightweight, AI-inspired insights based on your recent stock activity.
        </p>
      </section>

      {loading ? (
        <section className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">
            Analysing inventory activity…
          </p>
        </section>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-4">
            <div className="rounded-xl border bg-card p-4 shadow-sm">
              <p className="text-xs font-medium uppercase text-muted-foreground">
                Tracked items
              </p>
              <p className="mt-3 text-3xl font-semibold">{totalItems}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Unique medicines with activity in this workspace.
              </p>
            </div>

            <div className="rounded-xl border bg-card p-4 shadow-sm">
              <p className="text-xs font-medium uppercase text-muted-foreground">
                Units dispensed / adjusted
              </p>
              <p className="mt-3 text-3xl font-semibold">{totalUsage}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Total units moved out of stock (negative adjustments).
              </p>
            </div>

            <div className="rounded-xl border bg-card p-4 shadow-sm">
              <p className="text-xs font-medium uppercase text-muted-foreground">
                Items with usage data
              </p>
              <p className="mt-3 text-3xl font-semibold">
                {itemsWithUsageData}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Medicines where we can infer demand from stock logs.
              </p>
            </div>

            <div className="rounded-xl border bg-card p-4 shadow-sm">
              <p className="text-xs font-medium uppercase text-muted-foreground">
                Reorder suggestions
              </p>
              <p className="mt-3 text-3xl font-semibold">
                {itemsWithReorderSuggestion}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Lines where we recommend topping up stock soon.
              </p>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">
                    Fast-moving medicines
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Ranked by total units leaving stock.
                  </p>
                </div>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  Top {fastMoving.length || 0}
                </span>
              </div>

              {fastMoving.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No usage data yet. Adjust stock or record movements to see
                  trends here.
                </p>
              ) : (
                <ol className="space-y-2 text-sm">
                  {fastMoving.map((summary, index) => (
                    <li
                      key={summary.item.id}
                      className="flex items-start justify-between gap-3 rounded-lg bg-background px-3 py-2"
                    >
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground">
                          #{index + 1}
                        </p>
                        <p className="font-medium text-gray-900 dark:text-gray-50">
                          {summary.item.brandName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {summary.item.genericName} • {summary.item.category}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {summary.totalUsage} {summary.item.unit} used
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
                          {summary.avgDailyUsage
                            ? `≈ ${summary.avgDailyUsage.toFixed(
                                1,
                              )} / day • ${renderDaysLeft(summary)}`
                            : renderDaysLeft(summary)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">
                    Frequently restocked
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Items that rely on regular replenishment.
                  </p>
                </div>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  Top {restockFrequency.length || 0}
                </span>
              </div>

              {restockFrequency.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No restock events logged yet. Use &quot;Adjust stock&quot; to
                  record inbound movements.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {restockFrequency.map((entry) => (
                    <li
                      key={entry.item.id}
                      className="flex items-start justify-between gap-3 rounded-lg bg-background px-3 py-2"
                    >
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-50">
                          {entry.item.brandName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {entry.item.genericName} • {entry.item.category}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-semibold text-blue-600 dark:text-blue-400">
                          {entry.restockCount} restocks
                        </p>
                        {entry.lastRestockAt ? (
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            Last:{" "}
                            {new Date(
                              entry.lastRestockAt,
                            ).toLocaleDateString()}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">
                  Reorder suggestions
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Simple heuristic: suggested quantity = (reorder level × 2) −
                  current quantity.
                </p>
              </div>
            </div>

            {reorderSuggestions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No urgent reorder suggestions right now. Monitor alerts to stay
                ahead of issues.
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {reorderSuggestions.map((entry) => (
                  <li
                    key={entry.item.id}
                    className="flex items-start justify-between gap-3 rounded-lg bg-background px-3 py-2"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-50">
                        {entry.item.brandName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        On hand: {entry.item.quantity} {entry.item.unit} •
                        Reorder level: {entry.item.reorderLevel}{" "}
                        {entry.item.unit}
                      </p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-semibold text-amber-600 dark:text-amber-400">
                        Suggest: {entry.suggestedQuantity} {entry.item.unit}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {renderSuggestionDaysLeft(entry)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}


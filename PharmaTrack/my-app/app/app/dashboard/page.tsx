'use client';

import { useEffect, useState } from "react";

import { getExpiredItems, getExpiringSoonItems, getLowStockItems } from "@/lib/alerts";
import {
  type MedicineItem,
  type StockLog,
  getAllItems,
  getAllStockLogs,
} from "@/lib/inventory";

type EnrichedLog = StockLog & {
  itemName: string;
  itemUnit: string;
};

export default function DashboardPage() {
  const [items, setItems] = useState<MedicineItem[]>([]);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [expiringSoonCount, setExpiringSoonCount] = useState(0);
  const [expiredCount, setExpiredCount] = useState(0);
  const [recentLogs, setRecentLogs] = useState<EnrichedLog[]>([]);

  useEffect(() => {
    const refresh = () => {
      const latestItems = getAllItems();
      const low = getLowStockItems(latestItems);
      const soon = getExpiringSoonItems(30, latestItems);
      const expired = getExpiredItems(latestItems);
      const logs = getAllStockLogs();

      logs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      const enriched: EnrichedLog[] = logs.slice(0, 5).map((log) => {
        const item = latestItems.find((candidate) => candidate.id === log.itemId);
        return {
          ...log,
          itemName: item?.brandName ?? "Unknown item",
          itemUnit: item?.unit ?? "unit",
        };
      });

      setItems(latestItems);
      setLowStockCount(low.length);
      setExpiringSoonCount(soon.length);
      setExpiredCount(expired.length);
      setRecentLogs(enriched);
    };

    refresh();

    // Lightweight polling to keep the dashboard in sync with inventory changes.
    const id = window.setInterval(refresh, 5000);
    return () => window.clearInterval(id);
  }, []);

  const totalItems = items.length;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          High-level view of stock levels, expiries, and today&apos;s activity.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Total items
          </p>
          <p className="mt-3 text-3xl font-semibold">{totalItems}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Unique medicine lines being tracked.
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Low stock
          </p>
          <p className="mt-3 text-3xl font-semibold">{lowStockCount}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Items at or below their reorder level.
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Expiring soon
          </p>
          <p className="mt-3 text-3xl font-semibold">{expiringSoonCount}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Batches expiring in the next 30 days.
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Expired
          </p>
          <p className="mt-3 text-3xl font-semibold">{expiredCount}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Items already past their expiry date.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="text-sm font-semibold tracking-tight">
            Recent inventory movements
          </h2>
          {recentLogs.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No recent stock activity yet. Adjust stock or add items to see
              history here.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {recentLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex items-start justify-between gap-3 rounded-lg bg-background px-3 py-2"
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-50">
                      {log.itemName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {log.reason}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p
                      className={
                        log.delta >= 0
                          ? "font-semibold text-emerald-600 dark:text-emerald-400"
                          : "font-semibold text-red-600 dark:text-red-400"
                      }
                    >
                      {log.delta > 0 ? "+" : ""}
                      {log.delta} {log.itemUnit}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="text-sm font-semibold tracking-tight">
            Predicted demand
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            For this MVP, predictions are not yet implemented. Use the alerts
            and inventory views to prioritise replenishment decisions.
          </p>
        </div>
      </section>
    </div>
  );
}


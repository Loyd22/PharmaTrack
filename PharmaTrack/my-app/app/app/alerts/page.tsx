'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getExpiredItems, getExpiringSoonItems, getLowStockItems } from "@/lib/alerts";
import {
  type MedicineItem,
  adjustStock,
  getAllItems,
} from "@/lib/inventory";

type AdjustState = {
  id?: string;
  delta: string;
  reason: string;
};

export default function AlertsPage() {
  const router = useRouter();
  const [lowStock, setLowStock] = useState<MedicineItem[]>([]);
  const [expiringSoon, setExpiringSoon] = useState<MedicineItem[]>([]);
  const [expired, setExpired] = useState<MedicineItem[]>([]);
  const [adjustForm, setAdjustForm] = useState<AdjustState>({
    delta: "",
    reason: "",
  });
  const [mode, setMode] = useState<"idle" | "adjust">("idle");
  const [error, setError] = useState<string | null>(null);

  const refreshAlerts = () => {
    const items = getAllItems();
    setLowStock(getLowStockItems(items));
    setExpiringSoon(getExpiringSoonItems(30, items));
    setExpired(getExpiredItems(items));
  };

  useEffect(() => {
    refreshAlerts();
  }, []);

  const openAdjust = (item: MedicineItem) => {
    setAdjustForm({
      id: item.id,
      delta: "",
      reason: `Restock ${item.brandName}`,
    });
    setError(null);
    setMode("adjust");
  };

  const closeAdjust = () => {
    setMode("idle");
    setError(null);
  };

  const handleSubmitAdjust = () => {
    if (!adjustForm.id) return;

    try {
      setError(null);
      const parsed = Number(adjustForm.delta);
      if (!Number.isFinite(parsed) || parsed === 0) {
        throw new Error("Adjustment must be a non-zero number.");
      }

      adjustStock(adjustForm.id, parsed, adjustForm.reason);
      refreshAlerts();
      closeAdjust();
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to adjust stock. Please try again.";
      setError(message);
    }
  };

  const renderSection = (
    title: string,
    description: string,
    items: MedicineItem[],
  ) => (
    <section className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          {items.length} items
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No items in this category right now.
        </p>
      ) : (
        <ul className="space-y-3 text-sm">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 rounded-lg border bg-background px-3 py-3 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-50">
                  {item.brandName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.genericName} • {item.category} • Batch{" "}
                  {item.batchNumber}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Qty: <span className="font-medium">{item.quantity}</span>{" "}
                  {item.unit} • Reorder at {item.reorderLevel} {item.unit} •
                  Expiry {item.expiryDate}
                </p>
              </div>
              <div className="flex gap-2 md:flex-col md:items-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openAdjust(item)}
                >
                  Restock
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => router.push("/app/inventory")}
                >
                  View item
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const lowStockCount = lowStock.length;
  const expiringSoonCount = expiringSoon.length;
  const expiredCount = expired.length;

  return (
    <div className="space-y-6 md:space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
          Alerts
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor expiring medicines, low stock, and compliance risks.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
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

      {renderSection(
        "Low stock",
        "Items that have reached or fallen below their reorder level.",
        lowStock,
      )}

      {renderSection(
        "Expiring soon",
        "Stock that will expire within the next 30 days.",
        expiringSoon,
      )}

      {renderSection(
        "Expired",
        "Stock that is already past its expiry date and should be removed from sale.",
        expired,
      )}

      {mode === "adjust" && (
        <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold tracking-tight">
                Restock item
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Use positive numbers for received stock, negative for returns or
                corrections.
              </p>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={closeAdjust}>
              ✕
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-1 text-left text-sm md:col-span-1">
              <label htmlFor="delta" className="font-medium">
                Quantity change
              </label>
              <input
                id="delta"
                type="number"
                step="1"
                value={adjustForm.delta}
                onChange={(event) =>
                  setAdjustForm((current) => ({
                    ...current,
                    delta: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
              />
            </div>

            <div className="space-y-1 text-left text-sm md:col-span-2">
              <label htmlFor="reason" className="font-medium">
                Reason
              </label>
              <input
                id="reason"
                value={adjustForm.reason}
                onChange={(event) =>
                  setAdjustForm((current) => ({
                    ...current,
                    reason: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
                placeholder="Purchase order received, stock take correction, etc."
              />
            </div>
          </div>

          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={closeAdjust}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSubmitAdjust}>
              Apply adjustment
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}


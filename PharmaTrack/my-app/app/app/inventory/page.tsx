'use client';

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  type MedicineItem,
  type NewMedicineItem,
  adjustStock,
  addItem,
  deleteItem,
  getAllItems,
  updateItem,
} from "@/lib/inventory";

type Mode = "idle" | "add" | "edit" | "adjust";

type FormState = {
  id?: string;
  brandName: string;
  genericName: string;
  category: string;
  batchNumber: string;
  supplier: string;
  unit: string;
  costPrice: string;
  sellPrice: string;
  quantity: string;
  reorderLevel: string;
  expiryDate: string;
};

type AdjustState = {
  id?: string;
  delta: string;
  reason: string;
};

type Status = "healthy" | "reorder" | "out" | "expired";

function getStatus(item: MedicineItem): Status {
  const today = new Date().toISOString().slice(0, 10);
  if (item.expiryDate <= today) return "expired";
  if (item.quantity <= 0) return "out";
  if (item.quantity <= item.reorderLevel) return "reorder";
  return "healthy";
}

export default function InventoryPage() {
  const [items, setItems] = useState<MedicineItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [sortBy, setSortBy] = useState<"name" | "expiry" | "quantity">(
    "name",
  );
  const [mode, setMode] = useState<Mode>("idle");
  const [form, setForm] = useState<FormState>({
    brandName: "",
    genericName: "",
    category: "",
    batchNumber: "",
    supplier: "",
    unit: "",
    costPrice: "",
    sellPrice: "",
    quantity: "",
    reorderLevel: "",
    expiryDate: "",
  });
  const [adjustForm, setAdjustForm] = useState<AdjustState>({
    delta: "",
    reason: "",
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initial load (also seeds demo data if empty).
    setItems(getAllItems());
  }, []);

  const filteredItems = useMemo(() => {
    const query = search.toLowerCase().trim();

    let next = [...items];

    if (query) {
      next = next.filter(
        (item) =>
          item.brandName.toLowerCase().includes(query) ||
          item.genericName.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.batchNumber.toLowerCase().includes(query),
      );
    }

    if (statusFilter !== "all") {
      next = next.filter((item) => getStatus(item) === statusFilter);
    }

    next.sort((a, b) => {
      if (sortBy === "name") {
        return a.brandName.localeCompare(b.brandName);
      }
      if (sortBy === "expiry") {
        return a.expiryDate.localeCompare(b.expiryDate);
      }
      return b.quantity - a.quantity;
    });

    return next;
  }, [items, search, statusFilter, sortBy]);

  const resetForm = () => {
    setForm({
      brandName: "",
      genericName: "",
      category: "",
      batchNumber: "",
      supplier: "",
      unit: "tablet",
      costPrice: "",
      sellPrice: "",
      quantity: "",
      reorderLevel: "",
      expiryDate: "",
    });
    setError(null);
  };

  const openAdd = () => {
    resetForm();
    setMode("add");
  };

  const openEdit = (item: MedicineItem) => {
    setForm({
      id: item.id,
      brandName: item.brandName,
      genericName: item.genericName,
      category: item.category,
      batchNumber: item.batchNumber,
      supplier: item.supplier,
      unit: item.unit,
      costPrice: String(item.costPrice),
      sellPrice: String(item.sellPrice),
      quantity: String(item.quantity),
      reorderLevel: String(item.reorderLevel),
      expiryDate: item.expiryDate,
    });
    setError(null);
    setMode("edit");
  };

  const openAdjust = (item: MedicineItem) => {
    setAdjustForm({
      id: item.id,
      delta: "",
      reason: `Manual adjustment for ${item.brandName}`,
    });
    setError(null);
    setMode("adjust");
  };

  const closePanels = () => {
    setMode("idle");
    setError(null);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Delete this item from inventory?")) return;

    deleteItem(id);
    setItems(getAllItems());
  };

  const handleSubmitForm = () => {
    try {
      setError(null);

      const numeric = (value: string, label: string): number => {
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed < 0) {
          throw new Error(`${label} must be a non-negative number.`);
        }
        return parsed;
      };

      const base: NewMedicineItem = {
        brandName: form.brandName.trim(),
        genericName: form.genericName.trim(),
        category: form.category.trim() || "General",
        batchNumber: form.batchNumber.trim(),
        supplier: form.supplier.trim() || "Unknown supplier",
        unit: form.unit.trim() || "unit",
        costPrice: numeric(form.costPrice, "Cost price"),
        sellPrice: numeric(form.sellPrice, "Sell price"),
        quantity: numeric(form.quantity, "Quantity"),
        reorderLevel: numeric(form.reorderLevel, "Reorder level"),
        expiryDate: form.expiryDate,
      };

      if (!base.brandName || !base.genericName || !base.batchNumber) {
        throw new Error("Brand name, generic name, and batch number are required.");
      }

      if (!base.expiryDate) {
        throw new Error("Please select an expiry date.");
      }

      if (mode === "add") {
        addItem(base);
      } else if (mode === "edit" && form.id) {
        updateItem(form.id, base);
      }

      setItems(getAllItems());
      closePanels();
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save item. Please check the form.";
      setError(message);
    }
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
      setItems(getAllItems());
      closePanels();
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to adjust stock. Please try again.";
      setError(message);
    }
  };

  const renderStatusBadge = (item: MedicineItem) => {
    const status = getStatus(item);

    const labelMap: Record<Status, string> = {
      healthy: "Healthy",
      reorder: "Reorder soon",
      out: "Out of stock",
      expired: "Expired",
    };

    const colorMap: Record<Status, string> = {
      healthy: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300",
      reorder: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300",
      out: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300",
      expired: "bg-slate-900/5 text-slate-800 dark:bg-slate-100/10 dark:text-slate-200",
    };

    return (
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${colorMap[status]}`}
      >
        {labelMap[status]}
      </span>
    );
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <section className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
            Inventory
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage medicines, stock levels, and expiries for your pharmacy.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={openAdd}>
            Add item
          </Button>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-wrap gap-3">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by brand, generic, category, or batch…"
              className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
            />
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as Status | "all")
              }
              className="rounded-md border border-input bg-background px-2 py-2 text-xs md:text-sm"
            >
              <option value="all">All statuses</option>
              <option value="healthy">Healthy</option>
              <option value="reorder">Reorder soon</option>
              <option value="out">Out of stock</option>
              <option value="expired">Expired</option>
            </select>
            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as "name" | "expiry" | "quantity")
              }
              className="rounded-md border border-input bg-background px-2 py-2 text-xs md:text-sm"
            >
              <option value="name">Sort by name</option>
              <option value="expiry">Sort by expiry</option>
              <option value="quantity">Sort by quantity</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead className="bg-muted/40">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Medicine
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Batch
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Qty
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Reorder
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Expiry
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Status
                </th>
                <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-6 text-center text-sm text-muted-foreground"
                  >
                    No items found. Try adjusting your filters or add a new
                    medicine.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 align-top">
                      <div className="font-medium text-gray-900 dark:text-gray-50">
                        {item.brandName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.genericName} • {item.category}
                      </div>
                    </td>
                    <td className="px-3 py-2 align-top text-xs text-muted-foreground">
                      <div>{item.batchNumber}</div>
                      <div>{item.supplier}</div>
                    </td>
                    <td className="px-3 py-2 align-top whitespace-nowrap">
                      <div className="text-sm font-medium">
                        {item.quantity} {item.unit}
                      </div>
                    </td>
                    <td className="px-3 py-2 align-top whitespace-nowrap text-sm text-muted-foreground">
                      {item.reorderLevel} {item.unit}
                    </td>
                    <td className="px-3 py-2 align-top whitespace-nowrap text-sm text-muted-foreground">
                      {item.expiryDate}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {renderStatusBadge(item)}
                    </td>
                    <td className="px-3 py-2 align-top text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="outline"
                          size="icon-sm"
                          onClick={() => openAdjust(item)}
                          aria-label="Adjust stock"
                        >
                          ±
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          onClick={() => openEdit(item)}
                          aria-label="Edit item"
                        >
                          ✎
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => handleDelete(item.id)}
                          aria-label="Delete item"
                        >
                          🗑
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {(mode === "add" || mode === "edit") && (
        <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold tracking-tight">
                {mode === "add" ? "Add medicine" : "Edit medicine"}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Capture the core details needed to track this item.
              </p>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={closePanels}>
              ✕
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1 text-left text-sm">
              <label htmlFor="brandName" className="font-medium">
                Brand name
              </label>
              <input
                id="brandName"
                value={form.brandName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    brandName: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
                placeholder="Amoxicillin 500mg"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="genericName" className="font-medium">
                Generic name
              </label>
              <input
                id="genericName"
                value={form.genericName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    genericName: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
                placeholder="Amoxicillin"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="category" className="font-medium">
                Category
              </label>
              <input
                id="category"
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
                placeholder="Antibiotic"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="batchNumber" className="font-medium">
                Batch number
              </label>
              <input
                id="batchNumber"
                value={form.batchNumber}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    batchNumber: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
                placeholder="AMX-24-01"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="supplier" className="font-medium">
                Supplier
              </label>
              <input
                id="supplier"
                value={form.supplier}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    supplier: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
                placeholder="Medico Labs"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="unit" className="font-medium">
                Unit
              </label>
              <input
                id="unit"
                value={form.unit}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    unit: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
                placeholder="tablet, capsule, bottle…"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="costPrice" className="font-medium">
                Cost price
              </label>
              <input
                id="costPrice"
                type="number"
                min="0"
                step="0.01"
                value={form.costPrice}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    costPrice: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="sellPrice" className="font-medium">
                Sell price
              </label>
              <input
                id="sellPrice"
                type="number"
                min="0"
                step="0.01"
                value={form.sellPrice}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    sellPrice: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="quantity" className="font-medium">
                Quantity on hand
              </label>
              <input
                id="quantity"
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    quantity: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="reorderLevel" className="font-medium">
                Reorder level
              </label>
              <input
                id="reorderLevel"
                type="number"
                min="0"
                step="1"
                value={form.reorderLevel}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    reorderLevel: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
              />
            </div>

            <div className="space-y-1 text-left text-sm">
              <label htmlFor="expiryDate" className="font-medium">
                Expiry date
              </label>
              <input
                id="expiryDate"
                type="date"
                value={form.expiryDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    expiryDate: event.target.value,
                  }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background transition focus:border-ring focus:ring-2 focus:ring-ring/60"
              />
            </div>
          </div>

          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={closePanels}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSubmitForm}>
              {mode === "add" ? "Save item" : "Update item"}
            </Button>
          </div>
        </section>
      )}

      {mode === "adjust" && (
        <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold tracking-tight">
                Adjust stock
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Use positive numbers for received stock, negative for issues,
                wastage, or corrections.
              </p>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={closePanels}>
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
                placeholder="Stock take correction, patient return, expired, etc."
              />
            </div>
          </div>

          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={closePanels}>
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


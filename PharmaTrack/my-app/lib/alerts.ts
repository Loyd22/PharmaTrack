import {
  type MedicineItem,
  getAllItems,
} from "@/lib/inventory";

type StatusKind = "low" | "expiring" | "expired";

function getTodayDateOnly(): string {
  return new Date().toISOString().slice(0, 10);
}

function isLowStock(item: MedicineItem): boolean {
  return item.quantity <= item.reorderLevel;
}

function isExpired(item: MedicineItem, today: string): boolean {
  return item.expiryDate < today;
}

function isExpiringSoon(
  item: MedicineItem,
  days: number,
  today: string,
): boolean {
  if (isExpired(item, today)) return false;

  const expiry = new Date(item.expiryDate);
  const start = new Date(today);
  const diffMs = expiry.getTime() - start.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  return diffDays <= days;
}

function filterItems(
  kind: StatusKind,
  options?: { days?: number; items?: MedicineItem[] },
): MedicineItem[] {
  const items = options?.items ?? getAllItems();
  const today = getTodayDateOnly();

  if (kind === "low") {
    return items.filter((item) => isLowStock(item));
  }

  if (kind === "expired") {
    return items.filter((item) => isExpired(item, today));
  }

  const days = options?.days ?? 30;
  return items.filter((item) => isExpiringSoon(item, days, today));
}

export function getLowStockItems(items?: MedicineItem[]): MedicineItem[] {
  return filterItems("low", { items });
}

export function getExpiringSoonItems(
  days = 30,
  items?: MedicineItem[],
): MedicineItem[] {
  return filterItems("expiring", { days, items });
}

export function getExpiredItems(items?: MedicineItem[]): MedicineItem[] {
  return filterItems("expired", { items });
}



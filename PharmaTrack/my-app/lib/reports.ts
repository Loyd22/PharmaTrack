import {
  type MedicineItem,
  type StockLog,
  getAllItems,
  getAllStockLogs,
} from "@/lib/inventory";

export type UsageSummary = {
  item: MedicineItem;
  totalUsage: number;
  totalRestocked: number;
  netChange: number;
  firstLogAt?: string;
  lastLogAt?: string;
  daysTracked?: number;
  avgDailyUsage: number | null;
  daysToStockout: number | null;
  hasEnoughData: boolean;
};

export type RestockFrequency = {
  item: MedicineItem;
  restockCount: number;
  lastRestockAt?: string;
};

export type ReorderSuggestion = {
  item: MedicineItem;
  suggestedQuantity: number;
  daysToStockout: number | null;
};

type UsageBuckets = {
  logs: StockLog[];
  usageLogs: StockLog[];
  restockLogs: StockLog[];
};

function groupLogsByItem(
  items: MedicineItem[],
  logs: StockLog[],
): Map<string, UsageBuckets> {
  const map = new Map<string, UsageBuckets>();

  for (const item of items) {
    map.set(item.id, { logs: [], usageLogs: [], restockLogs: [] });
  }

  for (const log of logs) {
    const bucket = map.get(log.itemId);
    if (!bucket) continue;
    bucket.logs.push(log);
    if (log.delta < 0) bucket.usageLogs.push(log);
    if (log.delta > 0) bucket.restockLogs.push(log);
  }

  return map;
}

function buildUsageSummary(
  item: MedicineItem,
  buckets: UsageBuckets,
): UsageSummary {
  if (buckets.logs.length === 0) {
    return {
      item,
      totalUsage: 0,
      totalRestocked: 0,
      netChange: 0,
      avgDailyUsage: null,
      daysToStockout: null,
      hasEnoughData: false,
    };
  }

  const totalUsage =
    buckets.usageLogs.reduce((sum, log) => sum + Math.abs(log.delta), 0) || 0;
  const totalRestocked =
    buckets.restockLogs.reduce((sum, log) => sum + log.delta, 0) || 0;
  const netChange = buckets.logs.reduce((sum, log) => sum + log.delta, 0);

  const sortedByTime = [...buckets.usageLogs].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );

  const firstLogAt = sortedByTime[0]?.createdAt;
  const lastLogAt = sortedByTime[sortedByTime.length - 1]?.createdAt;

  let daysTracked: number | undefined;
  let avgDailyUsage: number | null = null;
  let daysToStockout: number | null = null;
  let hasEnoughData = false;

  if (firstLogAt && lastLogAt && totalUsage > 0) {
    const start = new Date(firstLogAt);
    const end = new Date(lastLogAt);
    const diffMs = end.getTime() - start.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    daysTracked = Math.max(1, Math.round(diffDays) || 1);

    avgDailyUsage = totalUsage / daysTracked;

    if (avgDailyUsage > 0.1) {
      hasEnoughData = true;
      daysToStockout = item.quantity / avgDailyUsage;
    }
  }

  return {
    item,
    totalUsage,
    totalRestocked,
    netChange,
    firstLogAt,
    lastLogAt,
    daysTracked,
    avgDailyUsage,
    daysToStockout,
    hasEnoughData,
  };
}

export function getUsageSummaryPerItem(): UsageSummary[] {
  const items = getAllItems();
  const logs = getAllStockLogs();

  if (items.length === 0) return [];

  const grouped = groupLogsByItem(items, logs);

  return items.map((item) => {
    const buckets =
      grouped.get(item.id) ?? { logs: [], usageLogs: [], restockLogs: [] };
    return buildUsageSummary(item, buckets);
  });
}

export function getFastMovingItems(limit = 5): UsageSummary[] {
  return getUsageSummaryPerItem()
    .filter((summary) => summary.totalUsage > 0)
    .sort((a, b) => b.totalUsage - a.totalUsage)
    .slice(0, limit);
}

export function getRestockFrequency(
  limit = 5,
): RestockFrequency[] {
  const items = getAllItems();
  const logs = getAllStockLogs();

  if (items.length === 0) return [];

  const grouped = groupLogsByItem(items, logs);

  const entries: RestockFrequency[] = [];

  for (const item of items) {
    const bucket = grouped.get(item.id);
    if (!bucket) continue;

    const restocks = bucket.restockLogs;
    if (restocks.length === 0) continue;

    const lastRestockAt = restocks
      .map((log) => log.createdAt)
      .sort((a, b) => b.localeCompare(a))[0];

    entries.push({
      item,
      restockCount: restocks.length,
      lastRestockAt,
    });
  }

  return entries
    .sort((a, b) => b.restockCount - a.restockCount)
    .slice(0, limit);
}

export function getReorderSuggestions(): ReorderSuggestion[] {
  const summaries = getUsageSummaryPerItem();

  return summaries
    .map<ReorderSuggestion>((summary) => {
      const suggestedQuantity = Math.max(
        summary.item.reorderLevel * 2 - summary.item.quantity,
        0,
      );

      return {
        item: summary.item,
        suggestedQuantity,
        daysToStockout: summary.daysToStockout,
      };
    })
    .filter((entry) => entry.suggestedQuantity > 0)
    .sort((a, b) => b.suggestedQuantity - a.suggestedQuantity);
}



export type MedicineItem = {
  id: string;
  brandName: string;
  genericName: string;
  category: string;
  batchNumber: string;
  supplier: string;
  unit: string;
  costPrice: number;
  sellPrice: number;
  quantity: number;
  reorderLevel: number;
  expiryDate: string; // ISO date string
  createdAt: string;
  updatedAt: string;
};

export type StockLog = {
  id: string;
  itemId: string;
  delta: number;
  reason: string;
  quantityBefore: number;
  quantityAfter: number;
  createdAt: string;
};

export type NewMedicineItem = Omit<
  MedicineItem,
  "id" | "createdAt" | "updatedAt"
>;

const INVENTORY_KEY = "pharmatrack_inventory";
const STOCK_LOGS_KEY = "pharmatrack_stock_logs";

function getWindow(): Window | null {
  if (typeof window === "undefined") return null;
  return window;
}

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function readInventory(): MedicineItem[] {
  const win = getWindow();
  if (!win) return [];

  const raw = win.localStorage.getItem(INVENTORY_KEY);
  if (!raw) return seedDemoInventory();

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return seedDemoInventory();
    }
    const items = parsed as MedicineItem[];
    if (items.length === 0) {
      return seedDemoInventory();
    }
    return items;
  } catch {
    return seedDemoInventory();
  }
}

function writeInventory(items: MedicineItem[]): void {
  const win = getWindow();
  if (!win) return;
  win.localStorage.setItem(INVENTORY_KEY, JSON.stringify(items));
}

function readLogs(): StockLog[] {
  const win = getWindow();
  if (!win) return [];

  const raw = win.localStorage.getItem(STOCK_LOGS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as StockLog[];
  } catch {
    return [];
  }
}

function writeLogs(logs: StockLog[]): void {
  const win = getWindow();
  if (!win) return;
  win.localStorage.setItem(STOCK_LOGS_KEY, JSON.stringify(logs));
}

function seedDemoInventory(): MedicineItem[] {
  const win = getWindow();
  if (!win) return [];

  const now = new Date();
  const makeDate = (offsetDays: number) => {
    const date = new Date(now.getTime() + offsetDays * 24 * 60 * 60 * 1000);
    return date.toISOString().slice(0, 10);
  };

  const createdAt = now.toISOString();

  const demoItems: MedicineItem[] = [
    {
      id: createId("med"),
      brandName: "Amoxicillin 500mg",
      genericName: "Amoxicillin",
      category: "Antibiotic",
      batchNumber: "AMX-24-01",
      supplier: "Medico Labs",
      unit: "capsule",
      costPrice: 2.5,
      sellPrice: 5,
      quantity: 84,
      reorderLevel: 40,
      expiryDate: makeDate(365 * 2),
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: createId("med"),
      brandName: "Metformin 850mg",
      genericName: "Metformin",
      category: "Chronic",
      batchNumber: "MET-25-03",
      supplier: "Glenmark",
      unit: "tablet",
      costPrice: 1.2,
      sellPrice: 3,
      quantity: 32,
      reorderLevel: 50,
      expiryDate: makeDate(180),
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: createId("med"),
      brandName: "Salbutamol Inhaler",
      genericName: "Salbutamol",
      category: "Respiratory",
      batchNumber: "SAL-25-11",
      supplier: "Cipla",
      unit: "inhaler",
      costPrice: 120,
      sellPrice: 180,
      quantity: 0,
      reorderLevel: 10,
      expiryDate: makeDate(300),
      createdAt,
      updatedAt: createdAt,
    },
  ];

  writeInventory(demoItems);
  return demoItems;
}

export function getAllItems(): MedicineItem[] {
  return readInventory();
}

export function getItemById(id: string): MedicineItem | null {
  const items = readInventory();
  return items.find((item) => item.id === id) ?? null;
}

export function addItem(input: NewMedicineItem): MedicineItem {
  const win = getWindow();
  if (!win) {
    throw new Error("Inventory is only available in the browser.");
  }

  const now = new Date().toISOString();
  const items = readInventory();

  const item: MedicineItem = {
    ...input,
    id: createId("med"),
    createdAt: now,
    updatedAt: now,
  };

  const updated = [...items, item];
  writeInventory(updated);

  return item;
}

export function updateItem(
  id: string,
  patch: Partial<NewMedicineItem>,
): MedicineItem {
  const win = getWindow();
  if (!win) {
    throw new Error("Inventory is only available in the browser.");
  }

  const items = readInventory();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error("Item not found.");
  }

  const now = new Date().toISOString();
  const updatedItem: MedicineItem = {
    ...items[index],
    ...patch,
    updatedAt: now,
  };

  const updated = [...items];
  updated[index] = updatedItem;
  writeInventory(updated);

  return updatedItem;
}

export function deleteItem(id: string): void {
  const win = getWindow();
  if (!win) {
    throw new Error("Inventory is only available in the browser.");
  }

  const items = readInventory();
  const updated = items.filter((item) => item.id !== id);
  writeInventory(updated);
}

export function adjustStock(
  id: string,
  delta: number,
  reason: string,
): MedicineItem {
  const win = getWindow();
  if (!win) {
    throw new Error("Inventory is only available in the browser.");
  }

  const items = readInventory();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error("Item not found.");
  }

  const item = items[index];
  const quantityBefore = item.quantity;
  const rawAfter = quantityBefore + delta;
  const quantityAfter = rawAfter < 0 ? 0 : rawAfter;
  const now = new Date().toISOString();

  const updatedItem: MedicineItem = {
    ...item,
    quantity: quantityAfter,
    updatedAt: now,
  };

  const updatedItems = [...items];
  updatedItems[index] = updatedItem;
  writeInventory(updatedItems);

  const logs = readLogs();
  const log: StockLog = {
    id: createId("log"),
    itemId: id,
    delta: quantityAfter - quantityBefore,
    reason: reason.trim() || "Adjustment",
    quantityBefore,
    quantityAfter,
    createdAt: now,
  };
  writeLogs([...logs, log]);

  return updatedItem;
}

export function getAllStockLogs(): StockLog[] {
  return readLogs();
}



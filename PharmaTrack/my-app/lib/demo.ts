const DEMO_KEYS = [
  "pharmatrack_users",
  "pharmatrack_session",
  "pharmatrack_inventory",
  "pharmatrack_stock_logs",
] as const;

export function getDemoStorageKeys(): string[] {
  return [...DEMO_KEYS];
}

export function resetDemoData(): void {
  if (typeof window === "undefined") return;

  for (const key of DEMO_KEYS) {
    window.localStorage.removeItem(key);
  }
}



'use client';

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { getDemoStorageKeys, resetDemoData } from "@/lib/demo";

type Theme = "light" | "dark";

const THEME_KEY = "pharmatrack_theme";

export default function SettingsPage() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = window.localStorage.getItem(THEME_KEY) as Theme | null;
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

    const initial: Theme = stored ?? (prefersDark ? "dark" : "light");
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const handleThemeChange = (value: Theme) => {
    setTheme(value);

    if (typeof window === "undefined") return;

    window.localStorage.setItem(THEME_KEY, value);
    document.documentElement.classList.toggle("dark", value === "dark");
  };

  const handleResetDemo = () => {
    if (
      !window.confirm(
        "This will clear demo users, sessions, inventory, and stock logs for PharmaTrack on this device. You will be logged out. Continue?",
      )
    ) {
      return;
    }

    resetDemoData();
    window.location.href = "/";
  };

  const storageKeys = getDemoStorageKeys();

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure basic preferences for your pharmacy workspace.
        </p>
      </section>

      <section className="space-y-6 rounded-xl border bg-card p-5 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold tracking-tight">
            Pharmacy profile
          </h2>
          <p className="text-xs text-muted-foreground">
            In a full version, this will sync with your registration details.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1 text-sm">
            <p className="font-medium">Pharmacy name</p>
            <p className="text-muted-foreground">
              Loaded from your demo registration.
            </p>
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-medium">Time zone</p>
            <p className="text-muted-foreground">
              Used for expiries, alerts, and reports.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold tracking-tight">
            Appearance
          </h2>
          <p className="text-xs text-muted-foreground">
            Switch between light and dark themes for this device.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-sm">
          <Button
            variant={theme === "light" ? "default" : "outline"}
            size="sm"
            onClick={() => handleThemeChange("light")}
          >
            Light
          </Button>
          <Button
            variant={theme === "dark" ? "default" : "outline"}
            size="sm"
            onClick={() => handleThemeChange("dark")}
          >
            Dark
          </Button>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold tracking-tight">
            Notification preferences
          </h2>
          <p className="text-xs text-muted-foreground">
            Toggle which alerts should surface as high priority in the future.
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <label className="flex items-center justify-between gap-3">
            <span>Expiring batches</span>
            <input type="checkbox" defaultChecked className="h-4 w-4" />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span>Critical stock outs</span>
            <input type="checkbox" defaultChecked className="h-4 w-4" />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span>Low movement / dead stock</span>
            <input type="checkbox" className="h-4 w-4" />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold tracking-tight">
            Demo data
          </h2>
          <p className="text-xs text-muted-foreground">
            Clear all PharmaTrack data stored in this browser and start again
            with a fresh demo.
          </p>
        </div>

        <div className="space-y-2 text-xs text-muted-foreground">
          <p>Keys that will be cleared:</p>
          <ul className="list-inside list-disc">
            {storageKeys.map((key) => (
              <li key={key}>{key}</li>
            ))}
          </ul>
        </div>

        <Button
          variant="destructive"
          size="sm"
          onClick={handleResetDemo}
          className="mt-2"
        >
          Reset demo data
        </Button>
      </section>
    </div>
  );
}


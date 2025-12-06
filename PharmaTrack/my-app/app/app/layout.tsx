'use client';

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { AuthGuard } from "@/components/AuthGuard";
import { Button } from "@/components/ui/button";
import { logoutUser } from "@/lib/auth";

const navItems = [
  { href: "/app/dashboard", label: "Dashboard" },
  { href: "/app/inventory", label: "Inventory" },
  { href: "/app/alerts", label: "Alerts" },
  { href: "/app/reports", label: "Reports" },
  { href: "/app/settings", label: "Settings" },
] as const;

export default function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logoutUser();
    router.push("/");
  };

  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col bg-muted">
        <header className="border-b bg-background/80 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
            <Link
              href="/app/dashboard"
              className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white"
            >
              PharmaTrack
            </Link>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-muted-foreground sm:inline">
                Pharmacy inventory control
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="text-xs sm:text-sm"
              >
                Logout
              </Button>
            </div>
          </div>
        </header>

        <div className="flex flex-1">
          <aside className="hidden w-64 border-r bg-sidebar text-sidebar-foreground md:flex md:flex-col">
            <nav className="flex-1 space-y-1 p-4">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname?.startsWith(item.href + "/");

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      "flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
                    ].join(" ")}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t px-4 py-3 text-xs text-muted-foreground">
              Hackathon MVP • Not for production use
            </div>
          </aside>

          <main className="flex-1 bg-background px-4 py-6 md:px-8 md:py-10">
            <div className="mx-auto max-w-6xl space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}


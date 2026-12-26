"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ClipboardList,
  MapPin,
  Utensils,
  Tag,
  BarChart3,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { OrdersBoard } from "./OrdersBoard";
import { BranchesPanel } from "./BranchesPanel";
import { CatalogPanel } from "./CatalogPanel";
import { DealsDiscountsPanel } from "./DealsDiscountsPanel";
import { AnalyticsUsersPanel } from "./AnalyticsUsersPanel";
import type { Branch, UserRoleRecord } from "@/types/database";

type AdminTab = "orders" | "branches" | "catalog" | "deals" | "analytics";

export function AdminDashboardClient({
  admin,
  initialBranches,
}: {
  admin: UserRoleRecord;
  initialBranches: Branch[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("orders");
  const [branches, setBranches] = useState<Branch[]>(initialBranches);
  const [pendingCount, setPendingCount] = useState(0);

  const refreshBranches = useCallback(async () => {
    const res = await fetch("/api/admin/branches");
    if (res.ok) {
      const data = await res.json();
      setBranches(data.branches || []);
    }
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    Icon: typeof ClipboardList;
    superOnly?: boolean;
  }> = [
    { id: "orders", label: "Live Orders", Icon: ClipboardList },
    { id: "branches", label: "Branches & Map", Icon: MapPin, superOnly: true },
    { id: "catalog", label: "Menu & Prices", Icon: Utensils },
    { id: "deals", label: "Deals & Promos", Icon: Tag },
    { id: "analytics", label: "Analytics & Staff", Icon: BarChart3 },
  ];

  const visibleTabs = navItems.filter(
    (item) => !item.superOnly || admin.role === "super_admin"
  );

  const myBranchName =
    admin.role === "branch_manager"
      ? branches.find((b) => b.id === admin.branch_id)?.name_en || "My Branch"
      : "All Branches (Super Admin)";

  return (
    <div className="min-h-screen bg-[var(--sbf-bg)]">
      {/* Top Staff Header */}
      <header className="no-print sticky top-0 z-30 border-b border-[var(--sbf-border)] bg-[var(--sbf-surface)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/sbf-logo.svg"
              alt="SBF Foods"
              width={38}
              height={38}
              className="h-9 w-9 rounded-full"
            />
            <div>
              <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--sbf-crimson)]">
                SBF Staff Console
              </h1>
              <p className="text-xs font-medium text-[var(--sbf-ink-muted)]">
                {admin.full_name} · {myBranchName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs font-bold text-[var(--sbf-ink)] hover:border-[var(--sbf-crimson)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Storefront</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs font-bold text-[var(--sbf-ink-muted)] hover:bg-[var(--sbf-surface-muted)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Tablet-friendly Tab Bar */}
        <nav className="no-scrollbar mx-auto flex max-w-7xl gap-1.5 overflow-x-auto border-t border-[var(--sbf-border)] px-4 py-2 sm:px-6">
          {visibleTabs.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-[var(--radius-sm)] px-4 text-xs font-bold transition ${
                  active
                    ? "bg-[var(--sbf-crimson)] text-white"
                    : "text-[var(--sbf-ink)] hover:bg-[var(--sbf-surface-muted)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
                {id === "orders" && pendingCount > 0 && (
                  <span className="rounded-full bg-[var(--sbf-gold)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--sbf-ink)]">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {tab === "orders" && (
          <OrdersBoard
            admin={admin}
            branches={branches}
            onPendingCountChange={setPendingCount}
          />
        )}
        {tab === "branches" && admin.role === "super_admin" && (
          <BranchesPanel branches={branches} onRefresh={refreshBranches} />
        )}
        {tab === "catalog" && (
          <CatalogPanel admin={admin} branches={branches} />
        )}
        {tab === "deals" && (
          <DealsDiscountsPanel admin={admin} branches={branches} />
        )}
        {tab === "analytics" && (
          <AnalyticsUsersPanel admin={admin} branches={branches} />
        )}
      </main>
    </div>
  );
}
